export async function PATCH() {
  return Response.json(
    {
      success: false,
      message: "Ribbon quantity is saved when the custom order is submitted.",
    },
    { status: 405 },
  );
}
