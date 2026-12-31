"use client";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { getCategory } from "../../lib/api/categories";
import { getSubCategory } from "../../lib/api/subcategories";
import { useState, useEffect } from "react";

export function AccordionDemo({ filterproducts }) {
  const [category, setCategory] = useState([]);
  const [subCategory, setSubCategory] = useState([]);

  useEffect(() => {
    async function fetchData() {
      const [catData, subCatData] = await Promise.all([
        getCategory(),
        getSubCategory(),
      ]);
      setCategory(catData);
      setSubCategory(subCatData);
    }
    fetchData();
  }, []);

  return (
    <Accordion className="w-full">
      <AccordionItem value="all" className="border-border">
        <AccordionTrigger
          onClick={() => filterproducts("all")}
          className="items-center rounded-none py-3.5 text-sm font-medium tracking-normal text-foreground hover:no-underline"
        >
          <span className="min-w-0 flex-1 pr-3 text-left leading-normal break-words">
            All catalog
          </span>
        </AccordionTrigger>
      </AccordionItem>

      {category?.map((data) => {
        const matchingSubs = subCategory?.filter(
          (sub) => sub.category_id === data.id
        );
        const hasSubs = matchingSubs && matchingSubs.length > 0;

        return (
          <AccordionItem
            key={data.id}
            value={`cat-${data.id}`}
            className="border-border"
          >
            <AccordionTrigger
              onClick={() => filterproducts(data.title)}
              className="items-center rounded-none py-3.5 text-sm font-medium tracking-normal text-foreground hover:no-underline"
            >
              <span className="min-w-0 flex-1 pr-3 text-left leading-normal break-words capitalize">
                {data.title}
              </span>
            </AccordionTrigger>

            {hasSubs ? (
              <AccordionContent className="overflow-visible pb-3">
                <ul className="flex flex-col gap-0.5 border-l border-border pl-3">
                  {matchingSubs.map((subdata) => (
                    <li key={subdata.id}>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          filterproducts(subdata.title);
                        }}
                        className="w-full cursor-pointer py-2 text-left text-sm leading-normal break-words text-muted-foreground transition hover:text-primary"
                      >
                        {subdata.title}
                      </button>
                    </li>
                  ))}
                </ul>
              </AccordionContent>
            ) : null}
          </AccordionItem>
        );
      })}
    </Accordion>
  );
}
