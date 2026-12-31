import { GoogleGenAI, Type } from "@google/genai";
import { supabaseAdmin } from "../../../lib/supabase-admin";
import { createCatalogOrder as CreateOrder } from "../../../lib/server/orders";
import { SYSTEM_PROMPT } from "../../../lib/systemPrompt";
import {
  getProductById,
  listCategories,
  resolveOrderProducts,
  searchProducts,
} from "../../../lib/chat-catalog";
import { buildModelHistory } from "../../../lib/chat-memory";
import {
  applyReplyHintsToState,
  applyToolResultToState,
  applyUserMessageToState,
  loadChatState,
  saveChatState,
} from "../../../lib/chat-state";
import { groundChatReply } from "../../../lib/chat-grounding";
import { formatChatReplyWithProductCards } from "../../../lib/chat-product-cards";

export const maxDuration = 60;

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

const MODEL = "gemini-3.1-flash-lite";
const MAX_TOOL_CALLS = 8;

const productTools = [
  {
    functionDeclarations: [
      {
        name: "listCategories",
        description:
          "List catalog categories and their subcategories created in the admin dashboard.",
        parameters: {
          type: Type.OBJECT,
          properties: {},
        },
      },
      {
        name: "searchProducts",
        description:
          "Search catalog products by keyword, category, subcategory, USD price range, unit, or sort order.",
        parameters: {
          type: Type.OBJECT,
          properties: {
            query: {
              type: Type.STRING,
              description: "Product name, SKU, or keyword.",
            },
            category: {
              type: Type.STRING,
              description: "Exact category title.",
            },
            subCategory: {
              type: Type.STRING,
              description: "Exact subcategory title.",
            },
            minPrice: {
              type: Type.NUMBER,
              description: "Minimum USD price.",
            },
            maxPrice: {
              type: Type.NUMBER,
              description: "Maximum USD price.",
            },
            unit: {
              type: Type.STRING,
              description: "Unit of measure, such as Meter or Per piece.",
            },
            sort: {
              type: Type.STRING,
              description: "price_asc, price_desc, or newest.",
            },
            limit: {
              type: Type.NUMBER,
              description: "Maximum number of products to return, up to 20.",
            },
          },
        },
      },
      {
        name: "getProductById",
        description: "Fetch one catalog product by its database ID.",
        parameters: {
          type: Type.OBJECT,
          properties: {
            product_id: {
              type: Type.STRING,
              description: "The catalog product ID.",
            },
          },
          required: ["product_id"],
        },
      },
      {
        name: "allProductData",
        description:
          "Fetch a compact catalog overview. Prefer searchProducts when the customer asked for a category, price, or other filter.",
        parameters: {
          type: Type.OBJECT,
          properties: {
            category: {
              type: Type.STRING,
              description: "Optional product category.",
            },
          },
        },
      },
      {
        name: "CreateOrder",
        description:
          "Create a confirmed catalog order after the customer has confirmed name, email, phone, products, and quantities. Each product may be identified by product_id or by exact product title.",
        parameters: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            email: { type: Type.STRING },
            phone_number: { type: Type.STRING },
            Command: {
              type: Type.STRING,
              description: "Optional command, legion, or organization.",
            },
            address: { type: Type.STRING },
            DeliveryRequest: { type: Type.STRING },
            confirmed: {
              type: Type.BOOLEAN,
              description: "Must be true only after the customer confirms the order summary.",
            },
            products: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  product_id: {
                    type: Type.STRING,
                    description: "Catalog product ID when the customer gave an ID.",
                  },
                  title: {
                    type: Type.STRING,
                    description: "Exact catalog product title when the customer ordered by name.",
                  },
                  quantity: { type: Type.NUMBER },
                },
                required: ["quantity"],
              },
            },
          },
          required: ["name", "email", "phone_number", "products", "confirmed"],
        },
      },
      {
        name: "getOrderByCode",
        description:
          "Find an existing customer order using the exact order code provided by the customer.",
        parameters: {
          type: Type.OBJECT,
          properties: {
            order_code: {
              type: Type.STRING,
              description: "The exact order code provided by the customer.",
            },
          },
          required: ["order_code"],
        },
      },
    ],
  },
];

async function createConversation() {
  const { data, error } = await supabaseAdmin
    .from("conversations")
    .insert({})
    .select("id")
    .single();

  if (error) {
    throw new Error(`Conversation creation failed: ${error.message}`);
  }

  return data.id;
}

async function saveMessage(conversationId, role, content) {
  const { error } = await supabaseAdmin.from("chat_messages").insert({
    conversation_id: conversationId,
    role,
    content,
  });

  if (error) {
    throw new Error(`Message saving failed: ${error.message}`);
  }
}

async function getOrderByCode(orderCode) {
  if (!orderCode || typeof orderCode !== "string") {
    throw new Error("Please provide a valid order code.");
  }

  const { data: order, error: orderError } = await supabaseAdmin
    .from("order_data")
    .select("*")
    .eq("order_code", orderCode.trim())
    .maybeSingle();

  if (orderError) {
    throw new Error(orderError.message);
  }

  if (!order) {
    return {
      success: false,
      message: "No order found with this order code.",
    };
  }

  const { data: orderItems, error: itemsError } = await supabaseAdmin
    .from("order_items")
    .select("*")
    .eq("order_id", order.id);

  if (itemsError) {
    throw new Error(itemsError.message);
  }

  const productIds = (orderItems || [])
    .map((item) => item.product_id)
    .filter(Boolean);

  let productDetails = [];

  if (productIds.length > 0) {
    const { data, error } = await supabaseAdmin
      .from("productcard")
      .select("id, title")
      .in("id", productIds);

    if (error) {
      throw new Error(error.message);
    }

    productDetails = data || [];
  }

  const products = (orderItems || []).map((item) => {
    const product = productDetails.find(
      (p) => String(p.id) === String(item.product_id),
    );

    return {
      product_id: item.product_id,
      title: item.title || product?.title || "Product name unavailable",
      quantity: item.quantity,
    };
  });

  return {
    success: true,
    order: {
      order_code: order.order_code,
      customer_name: order.Full_Name,
      command: order.Command,
      created_at: order.created_at,
      status: order.status || "pending review",
      products,
    },
  };
}

async function executeFunction(call) {
  try {
    switch (call.name) {
      case "listCategories": {
        return await listCategories();
      }

      case "searchProducts": {
        const args = call.args && typeof call.args === "object" ? call.args : {};
        return await searchProducts(args);
      }

      case "getProductById": {
        const args = call.args || {};
        return await getProductById(args.product_id);
      }

      case "allProductData": {
        const args = call.args && typeof call.args === "object" ? call.args : {};
        return await searchProducts({
          ...args,
          limit: args.limit || 20,
        });
      }

      case "CreateOrder": {
        const args = call.args || {};
        const { name, email, phone_number, address, DeliveryRequest, Command } =
          args;

        if (args.confirmed !== true && args.confirmed !== "true") {
          throw new Error(
            "The customer must confirm the order summary before it can be placed.",
          );
        }

        if (!name?.trim()) {
          throw new Error("Customer name is required.");
        }

        if (!email?.trim()) {
          throw new Error("Customer email is required.");
        }

        if (!phone_number?.trim()) {
          throw new Error("Customer phone number is required.");
        }

        const products = await resolveOrderProducts(args.products);
        const command =
          Command?.trim() || products.map((product) => product.title).join(", ");

        const result = await CreateOrder({
          Full_Name: name.trim(),
          Email: email.trim(),
          Phone_number: phone_number.trim(),
          Command: command,
          address: address || null,
          DeliveryRequest: DeliveryRequest || null,
          products,
        });

        if (!result) {
          throw new Error("Database did not return an order.");
        }

        return {
          success: true,
          message: "Order successfully placed.",
          order: result,
          customer: {
            Full_Name: name.trim(),
            Email: email.trim(),
            Phone_number: phone_number.trim(),
            Command: command,
            address: address || null,
            DeliveryRequest: DeliveryRequest || null,
          },
          products,
        };
      }

      case "getOrderByCode": {
        const args = call.args || {};
        return await getOrderByCode(args.order_code);
      }

      default:
        throw new Error(`Unsupported function: ${call.name}`);
    }
  } catch (error) {
    console.error("Function execution failed:", error);

    return {
      success: false,
      error: error.message || "Function execution failed.",
    };
  }
}

async function createChat(message, conversationId = null) {
  if (!message || typeof message !== "string" || !message.trim()) {
    throw new Error("Message cannot be empty.");
  }

  if (!SYSTEM_PROMPT) {
    throw new Error("SYSTEM_PROMPT is missing.");
  }

  if (!conversationId) {
    conversationId = await createConversation();
  } else {
    const { data, error } = await supabaseAdmin
      .from("conversations")
      .select("id")
      .eq("id", conversationId)
      .single();

    if (error || !data) {
      throw new Error("Conversation not found.");
    }
  }

  const history = await buildModelHistory(conversationId);
  let chatState = applyUserMessageToState(
    await loadChatState(conversationId),
    message.trim(),
  );

  await saveMessage(conversationId, "user", message.trim());

  const contents = [
    ...history,
    {
      role: "user",
      parts: [{ text: message.trim() }],
    },
  ];

  let response = await ai.models.generateContent({
    model: MODEL,
    contents,
    config: {
      systemInstruction: SYSTEM_PROMPT,
      tools: productTools,
    },
  });

  let attempts = 0;
  let submittedOrder = null;
  const toolTrace = [];

  while (response.functionCalls?.length > 0 && attempts < MAX_TOOL_CALLS) {
    attempts++;

    const modelContent = response.candidates?.[0]?.content;

    if (!modelContent) {
      throw new Error("Gemini function call content is missing.");
    }

    contents.push(modelContent);

    const functionResponses = [];

    for (const call of response.functionCalls) {
      const result = await executeFunction(call);
      toolTrace.push({
        name: call.name,
        args: call.args || {},
        result,
      });
      chatState = applyToolResultToState(
        chatState,
        call.name,
        call.args || {},
        result,
      );

      if (call.name === "CreateOrder" && result?.success && result.order) {
        submittedOrder = {
          customer: result.customer,
          items: result.products,
          order: result.order,
        };
      }

      functionResponses.push({
        functionResponse: {
          ...(call.id ? { id: call.id } : {}),
          name: call.name,
          response: {
            result,
          },
        },
      });
    }

    contents.push({
      role: "user",
      parts: functionResponses,
    });

    response = await ai.models.generateContent({
      model: MODEL,
      contents,
      config: {
        systemInstruction: SYSTEM_PROMPT,
        tools: productTools,
      },
    });
  }

  if (response.functionCalls?.length > 0) {
    throw new Error("Maximum function calling attempts reached.");
  }

  const reply = response.text;

  if (!reply?.trim()) {
    throw new Error("Gemini returned an empty response.");
  }

  const grounded = await groundChatReply({
    reply,
    state: chatState,
    toolTrace,
    submittedOrder,
    rewrite: async (conflicts) => {
      const correction = await ai.models.generateContent({
        model: MODEL,
        contents: [
          {
            role: "user",
            parts: [
              {
                text: `Rewrite this sales reply so it uses only verified facts.
Conflicts:
${conflicts.join("\n")}

Verified state:
${JSON.stringify(chatState)}

Tool results:
${JSON.stringify(toolTrace)}

Original reply:
${reply}

Return HTML fragments only, using the same allowed tags as before. Do not use tables.`,
              },
            ],
          },
        ],
        config: {
          systemInstruction: SYSTEM_PROMPT,
        },
      });

      return correction.text;
    },
  });

  const formattedReply = await formatChatReplyWithProductCards(
    grounded.reply,
    toolTrace,
  );

  chatState = applyReplyHintsToState(chatState, formattedReply);
  await saveChatState(conversationId, chatState);
  await saveMessage(conversationId, "model", formattedReply);

  return {
    reply: formattedReply,
    conversationId,
    submittedOrder,
  };
}

export async function POST(request) {
  try {
    let body;
    try {
      body = await request.json();
    } catch {
      return Response.json(
        { error: "Request body must be valid JSON." },
        { status: 400 },
      );
    }

    const { message, conversationId = null } = body || {};

    if (!message || typeof message !== "string" || !message.trim()) {
      return Response.json(
        { error: "Message cannot be empty." },
        { status: 400 },
      );
    }

    const result = await createChat(message, conversationId);

    return Response.json(result);
  } catch (error) {
    console.error("Chat API error:", error);

    const message = error.message || "Something went wrong.";
    const status =
      message === "Message cannot be empty." ||
      message === "Conversation not found."
        ? 400
        : 500;

    return Response.json(
      {
        error: message,
      },
      {
        status,
      },
    );
  }
}
