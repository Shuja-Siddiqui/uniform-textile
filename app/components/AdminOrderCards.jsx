"use client";

import Image from "next/image";

function displayValue(value) {
  if (value == null) return "None";
  const text = String(value).trim();
  return text ? text : "None";
}

function formatOrderDate(value) {
  if (!value) return "None";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "None";
  return date.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function formatMoney(value) {
  const amount = Number(value);
  return Number.isFinite(amount) ? amount.toFixed(2) : "0.00";
}

function statusTone(status) {
  const value = String(status || "").toLowerCase();
  if (value === "cancelled") return "border-red-200 bg-red-50 text-red-700";
  if (value === "completed" || value === "dispatched") {
    return "border-emerald-200 bg-emerald-50 text-emerald-700";
  }
  if (value === "pending review") return "border-amber-200 bg-amber-50 text-amber-800";
  return "border-sky-200 bg-sky-50 text-sky-800";
}

function stripeFlexPercent(stripe, ribbonWidth) {
  const stripeWidth = parseFloat(stripe?.width);
  const totalWidth = parseFloat(ribbonWidth);

  if (Number.isFinite(stripeWidth) && Number.isFinite(totalWidth) && totalWidth > 0) {
    return Math.max(0, (stripeWidth / totalWidth) * 100);
  }

  return Number.isFinite(stripeWidth) ? Math.max(0, stripeWidth) : 0;
}

function Field({ label, value, wide = false }) {
  return (
    <div className={wide ? "sm:col-span-2" : undefined}>
      <dt className="text-[11px] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
        {label}
      </dt>
      <dd className="mt-1 text-sm leading-6 break-words text-foreground">
        {displayValue(value)}
      </dd>
    </div>
  );
}

function Section({ title, children }) {
  return (
    <section className="rounded-xl border border-border bg-muted/40 p-4">
      <h3 className="mb-3 text-sm font-semibold text-foreground">{title}</h3>
      {children}
    </section>
  );
}

function OrderHeader({
  kind,
  id,
  code,
  date,
  status,
  statuses,
  onStatusChange,
}) {
  return (
    <div className="flex flex-col gap-4 border-b border-border pb-4 lg:flex-row lg:items-start lg:justify-between">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-muted px-2.5 py-1 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
            {kind}
          </span>
          <span className="font-mono text-sm font-semibold text-foreground">#{id}</span>
          {code ? (
            <span className="truncate font-mono text-xs text-muted-foreground">{code}</span>
          ) : null}
        </div>
        <p className="mt-2 text-sm text-muted-foreground">{formatOrderDate(date)}</p>
      </div>

      <div className="flex w-full flex-col gap-2 sm:max-w-xs">
        <span className={`inline-flex w-fit rounded-full border px-2.5 py-1 text-xs font-medium capitalize ${statusTone(status)}`}>
          {displayValue(status)}
        </span>
        <label className="text-[11px] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
          Update status
        </label>
        <select
          value={status}
          onChange={(event) => onStatusChange(event.target.value)}
          className="h-10 w-full rounded-md border border-border bg-card px-3 text-sm text-foreground"
        >
          {statuses.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}

function StripePreview({ ribbon, index, svgUrl }) {
  const stripes = Array.isArray(ribbon?.stripes) ? ribbon.stripes : [];
  const previewUrl = svgUrl || ribbon?.svg_url;

  return (
    <div className="space-y-3">
      {previewUrl ? (
        <a href={previewUrl} target="_blank" rel="noreferrer" className="block">
          <Image
            src={previewUrl}
            alt={`Custom ribbon ${index + 1} design`}
            width={320}
            height={192}
            unoptimized
            className="h-48 w-full rounded-md border border-border bg-background object-contain"
          />
          <p className="mt-2 break-all text-xs text-muted-foreground">{previewUrl}</p>
        </a>
      ) : (
        <div className="flex h-12 w-full overflow-hidden rounded-md border border-border bg-background">
          {stripes.length ? (
            stripes.map((stripe, stripeIndex) => {
              const width = stripeFlexPercent(stripe, ribbon.width);
              return (
                <span
                  key={stripe.id || `${ribbon.id}-${stripeIndex}`}
                  title={`${displayValue(stripe.color)} · ${displayValue(stripe.width)}`}
                  className="block h-full"
                  style={{
                    backgroundColor: stripe.color || "#d4d4d8",
                    flex: `0 0 ${width}%`,
                  }}
                />
              );
            })
          ) : (
            <span className="flex h-full w-full items-center justify-center text-xs text-muted-foreground">
              No stripe pattern saved
            </span>
          )}
        </div>
      )}

      {stripes.length ? (
        <ul className="grid gap-2 sm:grid-cols-2">
          {stripes.map((stripe, stripeIndex) => (
            <li
              key={stripe.id || `${ribbon.id}-legend-${stripeIndex}`}
              className="flex items-center gap-2 text-sm text-foreground"
            >
              <span
                className="size-4 shrink-0 rounded-sm border border-border"
                style={{ backgroundColor: stripe.color || "#d4d4d8" }}
              />
              <span className="min-w-0 break-words">
                Stripe {stripeIndex + 1}: {displayValue(stripe.color)} · {displayValue(stripe.width)}
              </span>
            </li>
          ))}
        </ul>
      ) : null}

      <p className="text-xs text-muted-foreground">Ribbon {index + 1} preview</p>
    </div>
  );
}

export function CatalogOrderCard({
  order,
  items,
  findProduct,
  statuses,
  status,
  onStatusChange,
}) {
  const lineItems = Array.isArray(items) ? items : [];
  const total = lineItems.reduce((sum, item) => {
    const product = findProduct(item.product_id);
    return sum + (Number(product?.price) || 0) * (Number(item.quantity) || 0);
  }, 0);

  return (
    <article className="rounded-2xl border border-border bg-card p-5 shadow-sm">
      <OrderHeader
        kind="Catalog order"
        id={order.id}
        code={order.order_code}
        date={order.created_at}
        status={status}
        statuses={statuses}
        onStatusChange={onStatusChange}
      />

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Section title="Customer">
          <dl className="grid gap-3 sm:grid-cols-2">
            <Field label="Name" value={order.Full_Name} />
            <Field label="Email" value={order.Email} />
            <Field label="Phone" value={order.Phone_number} />
            <Field label="Command" value={order.Command} />
            <Field label="Address" value={order.address} wide />
            <Field label="Delivery notes" value={order.Delivery_request} wide />
          </dl>
        </Section>

        <Section title="Items">
          {lineItems.length ? (
            <div className="space-y-3">
              {lineItems.map((item) => {
                const product = findProduct(item.product_id);
                const quantity = Number(item.quantity) || 0;
                const lineTotal = (Number(product?.price) || 0) * quantity;
                return (
                  <div
                    key={item.id}
                    className="flex items-start justify-between gap-4 border-b border-border pb-3 last:border-b-0 last:pb-0"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-foreground">
                        {item.title || product?.title || `Product #${item.product_id}`}
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        Qty {quantity} {product?.unit || ""}
                      </p>
                    </div>
                    <p className="shrink-0 text-sm font-semibold tabular-nums text-foreground">
                      ${formatMoney(lineTotal)}
                    </p>
                  </div>
                );
              })}
              <div className="flex items-center justify-between pt-1">
                <p className="text-sm font-semibold text-foreground">Quote total</p>
                <p className="text-sm font-semibold tabular-nums text-foreground">
                  ${formatMoney(total)}
                </p>
              </div>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">No items recorded for this order.</p>
          )}
        </Section>
      </div>
    </article>
  );
}

export function ReferenceOrderCard({ order, statuses, status, onStatusChange }) {
  return (
    <article className="rounded-2xl border border-border bg-card p-5 shadow-sm">
      <OrderHeader
        kind="Reference image order"
        id={order.id}
        date={order.created_at}
        status={status}
        statuses={statuses}
        onStatusChange={onStatusChange}
      />

      <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_220px]">
        <div className="grid gap-4">
          <Section title="Customer">
            <dl className="grid gap-3 sm:grid-cols-2">
              <Field label="Name" value={order.full_name} />
              <Field label="Email" value={order.email} />
              <Field label="Phone" value={order.phone_number} />
              <Field label="Organization" value={order.organization} />
              <Field label="Address" value={order.adress} wide />
            </dl>
          </Section>

          <Section title="Request details">
            <dl className="grid gap-3 sm:grid-cols-2">
              <Field label="Quantity" value={order.quantity} />
              <Field label="Specifications" value={order.specification} wide />
            </dl>
          </Section>
        </div>

        <Section title="Reference image">
          {order.img ? (
            <a href={order.img} target="_blank" rel="noreferrer" className="block">
              <Image
                src={order.img}
                alt={`Reference image for order ${order.id}`}
                width={220}
                height={220}
                className="h-36 w-full rounded-lg border border-border object-contain sm:h-44"
              />
              <p className="mt-2 text-xs text-muted-foreground">Open full image</p>
            </a>
          ) : (
            <p className="text-sm text-muted-foreground">No image uploaded.</p>
          )}
        </Section>
      </div>
    </article>
  );
}

export function CustomRibbonOrderCard({ order, statuses, status, onStatusChange }) {
  const ribbons = Array.isArray(order?.ribbons) ? order.ribbons : [];
  const svgUrls = Array.isArray(order?.svg_urls) ? order.svg_urls : [];

  return (
    <article className="rounded-2xl border border-border bg-card p-5 shadow-sm">
      <OrderHeader
        kind="Custom ribbon order"
        id={order.id}
        date={order.created_at}
        status={status}
        statuses={statuses}
        onStatusChange={onStatusChange}
      />

      <div className="mt-4 grid gap-4">
        <Section title="Customer">
          <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <Field label="Name" value={order.Full_Name} />
            <Field label="Email" value={order.Email} />
            <Field label="Phone" value={order.Phone_number} />
            <Field label="Command" value={order.Command} />
            <Field label="Address" value={order.address} />
            <Field label="Delivery notes" value={order.DeliveryRequest} />
          </dl>
        </Section>

        {ribbons.length ? (
          ribbons.map((ribbon, index) => (
            <Section key={ribbon.id || index} title={`Ribbon ${index + 1}`}>
              <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <Field label="Type" value={ribbon.type_ribbon} />
                <Field label="Country" value={ribbon.country} />
                <Field label="Quantity" value={ribbon.quantity || 1} />
                <Field label="Width" value={ribbon.width} />
                <Field label="Length" value={ribbon.ribbon_length} />
                <Field label="Material" value={ribbon.material} />
                <Field label="Finish" value={ribbon.finish} />
                <Field label="Pattern" value={ribbon.pattern} />
              </dl>
              <div className="mt-4">
                <StripePreview
                  ribbon={ribbon}
                  index={index}
                  svgUrl={
                    ribbon.svg_url ||
                    svgUrls[
                      Array.isArray(order.custom_ribbon_id)
                        ? order.custom_ribbon_id.map(Number).indexOf(Number(ribbon.id))
                        : index
                    ]
                  }
                />
              </div>
            </Section>
          ))
        ) : (
          <Section title="Ribbon details">
            <p className="text-sm text-muted-foreground">No ribbon design is linked to this order.</p>
          </Section>
        )}
      </div>
    </article>
  );
}
