
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "motion/react";
import { Create_custom_ribbon } from "../../../lib/api/custom-ribbon";
import { toast } from "sonner";
import { AlertDialogDemo } from "../../components/CartDialogBox";
import { useCustomizedCart } from "../../context/CustomizedRibbon";
import {
    ArrowLeft,
    Undo2,
    Redo2,
    Plus,
    Minus,
    RotateCcw,
    Download,
    Check,
} from "lucide-react";

const initialStripes = [
    { id: 1, color: "#991B1B", width: 20 },
    { id: 2, color: "#FFFFFF", width: 15 },
    { id: 3, color: "#012169", width: 30 },
    { id: 4, color: "#FFFFFF", width: 15 },
    { id: 5, color: "#991B1B", width: 20 },
];

const templates = [
    {
        name: "British Standard",
        country: "British",
        width: 32,
        stripes: [
            { color: "#012169", width: 25 },
            { color: "#FFFFFF", width: 15 },
            { color: "#C8102E", width: 20 },
            { color: "#FFFFFF", width: 15 },
            { color: "#012169", width: 25 },
        ],
    },
    {
        name: "Italian",
        country: "Italian",
        width: 37,
        stripes: [
            { color: "#009246", width: 33.33 },
            { color: "#FFFFFF", width: 33.34 },
            { color: "#CE2B37", width: 33.33 },
        ],
    },
    {
        name: "NATO",
        country: "NATO",
        width: 35,
        stripes: [
            { color: "#012169", width: 20 },
            { color: "#FFFFFF", width: 20 },
            { color: "#C8102E", width: 20 },
            { color: "#FFFFFF", width: 20 },
            { color: "#012169", width: 20 },
        ],
    },
    {
        name: "UN",
        country: "UN",
        width: 35,
        stripes: [
            { color: "#5B9BD5", width: 100 },
        ],
    },
    {
        name: "Campaign Star",
        country: "British",
        width: 35,
        stripes: [
            { color: "#C8102E", width: 15 },
            { color: "#FFFFFF", width: 20 },
            { color: "#D4AF37", width: 30 },
            { color: "#FFFFFF", width: 20 },
            { color: "#C8102E", width: 15 },
        ],
    },
];

const palette = [
    "#991B1B",
    "#DC143C",
    "#800000",
    "#722F37",
    "#012169",
    "#4169E1",
    "#5D8AA8",
    "#15803D",
    "#16A34A",
    "#22C55E",
    "#EAB308",
    "#FACC15",
    "#FFFFFF",
    "#D1D5DB",
    "#374151",
    "#6B7280",
    "#000000",
];

const initialDesign = {
    stripes: initialStripes,
    selectedId: 3,
    pattern: "vertical",
    width: 32,
    length: 100,
};

function normalizeStripes(stripes) {
    const total = stripes.reduce((sum, stripe) => sum + stripe.width, 0);

    if (!total) {
        return stripes.map((stripe) => ({
            ...stripe,
            width: 100 / stripes.length,
        }));
    }

    return stripes.map((stripe) => ({
        ...stripe,
        width: (stripe.width / total) * 100,
    }));
}

export default function Page() {
    // const [form, setForm] = useState({
    //     ribbonType: "",
    //     country: "",
    //     material: "",
    //     finish: "",
    //     width: "",
    //     length: "",
    //     pattern: ""

    // })
    const [history, setHistory] = useState([initialDesign]);
    const [historyIndex, setHistoryIndex] = useState(0);
    const design = history[historyIndex];
    const [ribbonType, setRibbonType] = useState("Medal Ribbon");
    const [country, setCountry] = useState("British");
    const [material, setMaterial] = useState("Polyester");
    const [finish, setFinish] = useState("Grosgrain");
    const [customWidth, setCustomWidth] = useState("");
    const [customLength, setCustomLength] = useState("");
    const [customColor, setCustomColor] = useState("#FF0000");
    const [customHex, setCustomHex] = useState("#FF0000");
    const [snap, setSnap] = useState(true);
    const [symmetry, setSymmetry] = useState(false);
    const [templateName, setTemplateName] = useState("");
    const [savedTemplates, setSavedTemplates] = useState([]);
    const [message, setMessage] = useState("");
    const { addToCustomizedCart, Customizedcart } = useCustomizedCart()
    const selectedStripe = design?.stripes.find(
        (stripe) => stripe.id === design.selectedId
    );

    const totalStripeWidth = useMemo(
        () => design.stripes.reduce((sum, stripe) => sum + stripe.width, 0),
        [design.stripes]
    );

    const selectedWidth = selectedStripe
        ? (selectedStripe.width * design.width) / 100
        : 0;

    const handleValuesForm = (e) => {
        const { name, value } = e.target;

        setForm((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    function updateDesign(newDesign) {
        setHistory((prev) => [
            ...prev.slice(0, historyIndex + 1),
            newDesign,
        ]);

        setHistoryIndex((prev) => prev + 1);
        setMessage("");
    }

    function updateWidth(value) {
        const width = Number(value);

        if (!Number.isFinite(width) || width <= 0 || width > 200) return;

        updateDesign({
            ...design,
            width,
        });
    }

    function updateLength(value) {
        const length = Number(value);

        if (!Number.isFinite(length) || length <= 0 || length > 10000) return;

        updateDesign({
            ...design,
            length,
        });
    }


    function handleWidth(value) {
        if (value === "custom") return;
        updateWidth(value);
    }

    function handleLength(value) {
        if (value === "custom") return;
        updateLength(value);
    }


    function selectStripe(id) {
        updateDesign({
            ...design,
            selectedId: id,
        });
    }


    function addStripe() {
        const selected = design.stripes.find(
            (stripe) => stripe.id === design.selectedId
        );

        const color = "#EAB308";
        let newStripes;

        if (selected && selected.width > 1) {
            newStripes = design.stripes.map((stripe) => {
                if (stripe.id !== selected.id) return stripe;

                return {
                    ...stripe,
                    width: stripe.width / 2,
                };
            });

            newStripes.push({
                id: Date.now(),
                color,
                width: selected.width / 2,
            });
        } else {
            newStripes = [
                ...design.stripes,
                {
                    id: Date.now(),
                    color,
                    width: 100 / (design.stripes.length + 1),
                },
            ];

            newStripes = normalizeStripes(newStripes);
        }

        updateDesign({
            ...design,
            stripes: newStripes,
            selectedId: newStripes[newStripes.length - 1].id,
        });
    }


    function removeStripe() {
        if (design.stripes.length <= 1) {
            setMessage("At least one stripe is required.");
            return;
        }

        const index = design.stripes.findIndex(
            (stripe) => stripe.id === design.selectedId
        );

        const newStripes = normalizeStripes(
            design.stripes.filter(
                (stripe) => stripe.id !== design.selectedId
            )
        );

        const nextSelected = newStripes[
            Math.min(index, newStripes.length - 1)
        ];

        updateDesign({
            ...design,
            stripes: newStripes,
            selectedId: nextSelected.id,
        });
    }


    function applyColor(color) {
        if (!selectedStripe) return;

        updateDesign({
            ...design,
            stripes: design.stripes.map((stripe) =>
                stripe.id === design.selectedId
                    ? { ...stripe, color }
                    : stripe
            ),
        });

        setCustomColor(color);
        setCustomHex(color);
    }


    function changeStripeWidth(value) {
        if (!selectedStripe) return;

        let mm = Number(value);

        if (!Number.isFinite(mm) || mm <= 0) return;

        if (snap) {
            mm = Math.round(mm * 2) / 2;
        }

        const percentage = (mm / design.width) * 100;

        if (percentage >= 100) {
            setMessage("Selected stripe must be smaller than ribbon width.");
            return;
        }

        const otherStripes = design.stripes.filter(
            (stripe) => stripe.id !== design.selectedId
        );

        const otherTotal = otherStripes.reduce(
            (sum, stripe) => sum + stripe.width,
            0
        );

        const remaining = 100 - percentage;

        const newStripes = design.stripes.map((stripe) => {
            if (stripe.id === design.selectedId) {
                return { ...stripe, width: percentage };
            }

            return {
                ...stripe,
                width: otherTotal
                    ? (stripe.width / otherTotal) * remaining
                    : remaining / otherStripes.length,
            };
        });

        updateDesign({
            ...design,
            stripes: newStripes,
        });
    }


    function undo() {
        if (historyIndex > 0) {
            setHistoryIndex((prev) => prev - 1);
            setMessage("");
        }
    }


    function redo() {
        if (historyIndex < history.length - 1) {
            setHistoryIndex((prev) => prev + 1);
            setMessage("");
        }
    }


    function autoBalance() {
        const equalWidth = 100 / design.stripes.length;

        updateDesign({
            ...design,
            stripes: design.stripes.map((stripe) => ({
                ...stripe,
                width: equalWidth,
            })),
        });
    }


    function resetDesign() {
        updateDesign({
            ...initialDesign,
            stripes: initialStripes.map((stripe) => ({ ...stripe })),
        });

        setMessage("Design reset successfully.");
    }


    function toggleSymmetry() {
        const next = !symmetry;
        setSymmetry(next);

        if (next) {
            updateDesign({
                ...design,
                stripes: [...design.stripes].reverse(),
            });
        }
    }


    function changePattern(value) {
        updateDesign({
            ...design,
            pattern: value,
        });
    }


    function loadTemplate(template) {
        const stripes = template.stripes.map((stripe, index) => ({
            ...stripe,
            id: Date.now() + index,
        }));

        updateDesign({
            ...design,
            width: template.width,
            stripes: normalizeStripes(stripes),
            selectedId: stripes[0].id,
        });

        setCountry(template.country);
        setMessage(`${template.name} template loaded.`);
    }


    function saveTemplate() {
        if (!templateName.trim()) {
            setMessage("Please enter a template name.");
            return;
        }

        setSavedTemplates((prev) => [
            ...prev,
            {
                name: templateName.trim(),
                width: design.width,
                country,
                stripes: design.stripes.map(({ color, width }) => ({
                    color,
                    width,
                })),
            },
        ]);

        setTemplateName("");
        setMessage("Template saved for this session.");
    }


    function downloadFile(content, fileName, type) {
        const blob = new Blob([content], { type });
        const url = URL.createObjectURL(blob);

        const link = document.createElement("a");
        link.href = url;
        link.download = fileName;
        link.click();

        URL.revokeObjectURL(url);
    }


    function exportJSON() {
        const data = {
            ribbonType,
            country,
            material,
            finish,
            width_mm: design.width,
            length_mm: design.length,
            pattern: design.pattern,
            stripes: design.stripes.map((stripe) => ({
                color: stripe.color,
                width_percentage: Number(stripe.width.toFixed(2)),
                width_mm: Number(
                    ((stripe.width / 100) * design.width).toFixed(2)
                ),
            })),
        };

        downloadFile(
            JSON.stringify(data, null, 2),
            "ribbon-design.json",
            "application/json"
        );
    }


    function exportSVG() {
        const horizontal = design.pattern === "horizontal";
        const width = horizontal ? 200 : 100;
        const height = horizontal ? 100 : 200;

        let offset = 0;

        const rectangles = design.stripes
            .map((stripe) => {
                const size = (stripe.width / 100) * (horizontal ? height : width);

                const rect = horizontal
                    ? `<rect x="0" y="${offset}" width="${width}" height="${size}" fill="${stripe.color}" />`
                    : `<rect x="${offset}" y="0" width="${size}" height="${height}" fill="${stripe.color}" />`;

                offset += size;
                return rect;
            })
            .join("\n");

        const svg = `
      <svg xmlns="http://www.w3.org/2000/svg"
        width="${design.width}mm"
        height="${design.length}mm"
        viewBox="0 0 ${width} ${height}">
        ${rectangles}
      </svg>
    `;

        downloadFile(svg, "ribbon-design.svg", "image/svg+xml");
    }

    // cretae order of custom ribbon

    async function orderNow() {
        if (!design.width || !design.length || !design.stripes.length) {
            setMessage("Please complete your ribbon configuration.");
            return false;
        }

        try {
            const summary = await Create_custom_ribbon(
                ribbonType,
                country,
                `${design.width} mm`,
                `${design.length} mm`,
                material,
                finish,
                design.pattern,
                design.stripes.map((stripe) => ({
                    color: stripe.color,
                    width: `${(
                        (stripe.width / 100) *
                        design.width
                    ).toFixed(2)} mm`,
                }))
            );

            if (!summary?.id) {
                throw new Error("Custom ribbon could not be saved.");
            }

            addToCustomizedCart(summary);
            resetDesign();
            toast.success("Ribbon added in cart  successfully!!");
            return true;
        } catch (error) {
            toast.error(error.message || "Custom ribbon could not be saved.");
            return false;
        }
    }

    const stripeDirection =
        design.pattern === "horizontal" ? "column" : "row";

    const stripeBackground =
        design.pattern === "diagonal"
            ? "repeating-linear-gradient(45deg, transparent, transparent 5px, rgba(0,0,0,0.12) 5px, rgba(0,0,0,0.12) 7px)"
            : undefined;

    const isBalanced = Math.abs(totalStripeWidth - 100) < 0.01;
    const fieldClass =
        "mt-1.5 h-9 w-full border-0 border-b border-border bg-transparent px-0 text-sm text-foreground outline-none transition focus:border-primary";
    const toolBtn =
        "flex h-8 items-center justify-center gap-1.5 px-2 text-[11px] font-medium tracking-[0.08em] text-muted-foreground uppercase transition hover:text-foreground disabled:opacity-30";
    const toolBtnActive = "text-foreground";

    return (
        <section className="min-h-screen bg-background">
            {/* Top bar */}
            <div className="sticky top-16 z-30 border-b border-border bg-background sm:top-[4.5rem] lg:top-20">
                <div className="mx-auto flex min-h-14 max-w-7xl items-center justify-between gap-3 px-4 py-2 sm:px-6 lg:px-8">
                    <div className="flex min-w-0 items-center gap-3 sm:gap-4">
                        <Link
                            href="/builders"
                            className="inline-flex items-center gap-1.5 text-muted-foreground transition hover:text-foreground"
                        >
                            <ArrowLeft size={16} strokeWidth={1.5} />
                            <span className="hidden text-[11px] tracking-[0.14em] uppercase sm:inline">
                                Back
                            </span>
                        </Link>
                        <span className="hidden h-4 w-px bg-border sm:block" />
                        <div className="min-w-0">
                            <h1 className="truncate font-heading text-base font-semibold tracking-tight text-foreground sm:text-lg">
                                Ribbon designer
                            </h1>
                        </div>
                    </div>

                    <div className="flex items-center gap-3 sm:gap-5">
                        <div className="hidden items-center gap-3 text-[11px] tracking-[0.12em] uppercase md:flex">
                            <span className="text-foreground">{design.width} mm</span>
                            <span className="text-muted-foreground">·</span>
                            <span className="text-muted-foreground">
                                {design.stripes.length} stripes
                            </span>
                            <span className="text-muted-foreground">·</span>
                            <span
                                className={
                                    isBalanced ? "text-primary" : "text-destructive"
                                }
                            >
                                {isBalanced ? "Balanced" : "Unbalanced"}
                            </span>
                        </div>
                        <AlertDialogDemo
                            variant="customizedRibbon"
                            order={orderNow}
                        />
                    </div>
                </div>
            </div>

            <div className="mx-auto grid max-w-7xl lg:grid-cols-[200px_minmax(0,1fr)_280px] xl:grid-cols-[220px_minmax(0,1fr)_300px]">
                {/* Setup */}
                <aside className="order-2 border-b border-border lg:order-1 lg:self-start lg:border-r lg:border-b-0">
                    <div className="space-y-5 px-4 pt-0 pb-6 lg:sticky lg:top-[8.75rem] lg:max-h-[calc(100vh-9rem)] lg:overflow-y-auto sm:px-5">
                        <p className="border-b border-border py-3 text-[11px] font-medium tracking-[0.2em] text-muted-foreground uppercase">
                            Spec
                        </p>

                        {[
                            {
                                label: "Type",
                                node: (
                                    <select
                                        value={ribbonType}
                                        onChange={(e) => setRibbonType(e.target.value)}
                                        className={fieldClass}
                                    >
                                        <option>Medal Ribbon</option>
                                        <option>Military Ribbon</option>
                                        <option>Award Ribbon</option>
                                    </select>
                                ),
                            },
                            {
                                label: "Standard",
                                node: (
                                    <select
                                        value={country}
                                        onChange={(e) => setCountry(e.target.value)}
                                        className={fieldClass}
                                    >
                                        <option>British</option>
                                        <option>Italian</option>
                                        <option>NATO</option>
                                        <option>UN</option>
                                    </select>
                                ),
                            },
                        ].map((item) => (
                            <div key={item.label}>
                                <label className="text-[10px] tracking-[0.16em] text-muted-foreground uppercase">
                                    {item.label}
                                </label>
                                {item.node}
                            </div>
                        ))}

                        <div>
                            <label className="text-[10px] tracking-[0.16em] text-muted-foreground uppercase">
                                Width
                            </label>
                            <select
                                value={[16, 32, 35, 37].includes(design.width)
                                    ? design.width
                                    : "custom"}
                                onChange={(e) => handleWidth(e.target.value)}
                                className={fieldClass}
                            >
                                <option value="32">32 mm · British</option>
                                <option value="16">16 mm · Miniature</option>
                                <option value="35">35 mm</option>
                                <option value="37">37 mm</option>
                                <option value="custom">Custom</option>
                            </select>
                            <input
                                type="number"
                                min="1"
                                max="200"
                                placeholder="Custom mm"
                                value={customWidth}
                                onChange={(e) => setCustomWidth(e.target.value)}
                                onBlur={() => {
                                    if (customWidth) updateWidth(customWidth);
                                }}
                                className={fieldClass}
                            />
                        </div>

                        <div>
                            <label className="text-[10px] tracking-[0.16em] text-muted-foreground uppercase">
                                Length
                            </label>
                            <select
                                value={[80, 100, 120, 150].includes(design.length)
                                    ? design.length
                                    : "custom"}
                                onChange={(e) => handleLength(e.target.value)}
                                className={fieldClass}
                            >
                                <option value="80">80 mm</option>
                                <option value="100">100 mm</option>
                                <option value="120">120 mm</option>
                                <option value="150">150 mm</option>
                                <option value="custom">Custom</option>
                            </select>
                            <input
                                type="number"
                                min="1"
                                max="10000"
                                placeholder="Custom mm"
                                value={customLength}
                                onChange={(e) => setCustomLength(e.target.value)}
                                onBlur={() => {
                                    if (customLength) updateLength(customLength);
                                }}
                                className={fieldClass}
                            />
                        </div>

                        <div>
                            <p className="text-[10px] tracking-[0.16em] text-muted-foreground uppercase">
                                Pattern
                            </p>
                            <div className="mt-2 flex gap-1">
                                {["vertical", "horizontal", "diagonal"].map((p) => (
                                    <button
                                        key={p}
                                        type="button"
                                        onClick={() => changePattern(p)}
                                        className={`flex-1 py-2 text-[10px] tracking-[0.1em] uppercase transition ${
                                            design.pattern === p
                                                ? "bg-foreground text-background"
                                                : "text-muted-foreground hover:text-foreground"
                                        }`}
                                    >
                                        {p.slice(0, 4)}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div>
                            <label className="text-[10px] tracking-[0.16em] text-muted-foreground uppercase">
                                Material
                            </label>
                            <select
                                value={material}
                                onChange={(e) => setMaterial(e.target.value)}
                                className={fieldClass}
                            >
                                <option>Polyester</option>
                                <option>Nylon</option>
                                <option>Silk</option>
                            </select>
                        </div>

                        <div>
                            <label className="text-[10px] tracking-[0.16em] text-muted-foreground uppercase">
                                Finish
                            </label>
                            <select
                                value={finish}
                                onChange={(e) => setFinish(e.target.value)}
                                className={fieldClass}
                            >
                                <option>Grosgrain</option>
                                <option>Satin</option>
                                <option>Smooth</option>
                            </select>
                        </div>
                    </div>
                </aside>

                {/* Canvas */}
                <div className="order-1 min-w-0 border-b border-border lg:order-2 lg:border-b-0">
                    <div className="relative flex min-h-[42vh] items-center justify-center overflow-hidden bg-[var(--theme-hero)] sm:min-h-[52vh] lg:min-h-[62vh]">
                        <div
                            className="pointer-events-none absolute inset-0 opacity-[0.08]"
                            style={{
                                backgroundImage:
                                    "linear-gradient(to right, var(--foreground) 1px, transparent 1px), linear-gradient(to bottom, var(--foreground) 1px, transparent 1px)",
                                backgroundSize: "28px 28px",
                            }}
                        />
                        <motion.div
                            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_35%,color-mix(in_oklab,var(--theme-hero)_88%,black)_100%)]"
                            animate={{ opacity: [0.75, 1, 0.75] }}
                            transition={{
                                duration: 6,
                                repeat: Infinity,
                                ease: "easeInOut",
                            }}
                        />

                        <motion.div
                            layout
                            className="relative z-10 flex shadow-[0_25px_80px_rgba(0,0,0,0.55)]"
                            style={{
                                flexDirection: stripeDirection,
                                width:
                                    design.pattern === "horizontal"
                                        ? "min(100%, 360px)"
                                        : "min(100%, 200px)",
                                height:
                                    design.pattern === "horizontal"
                                        ? "min(260px, 55vw)"
                                        : "min(460px, 68vw)",
                            }}
                        >
                            <AnimatePresence initial={false}>
                                {design.stripes.map((stripe) => {
                                    const selected =
                                        design.selectedId === stripe.id;
                                    return (
                                        <motion.button
                                            key={stripe.id}
                                            layout
                                            type="button"
                                            title={`${stripe.color} · ${((stripe.width / 100) * design.width).toFixed(1)} mm`}
                                            onClick={() => selectStripe(stripe.id)}
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            exit={{ opacity: 0 }}
                                            className={`relative min-h-0 min-w-0 border-0 transition ${
                                                selected
                                                    ? "z-10 ring-2 ring-white ring-inset"
                                                    : "hover:brightness-110"
                                            }`}
                                            style={{
                                                backgroundColor: stripe.color,
                                                backgroundImage: stripeBackground,
                                                flex: `0 0 ${stripe.width}%`,
                                                cursor: "pointer",
                                            }}
                                        >
                                            {selected && (
                                                <span className="absolute inset-0 flex items-center justify-center">
                                                    <Check
                                                        size={14}
                                                        className="text-white drop-shadow"
                                                    />
                                                </span>
                                            )}
                                        </motion.button>
                                    );
                                })}
                            </AnimatePresence>
                        </motion.div>
                    </div>

                    <div className="border-t border-border bg-background px-4 py-4 sm:px-5">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <p className="text-[11px] tracking-[0.14em] text-muted-foreground uppercase">
                                {design.pattern} · {finish} · {design.length} mm
                            </p>
                            <div className="flex items-center gap-1">
                                <button
                                    type="button"
                                    onClick={undo}
                                    disabled={historyIndex === 0}
                                    className={toolBtn}
                                    aria-label="Undo"
                                >
                                    <Undo2 size={14} />
                                </button>
                                <button
                                    type="button"
                                    onClick={redo}
                                    disabled={historyIndex === history.length - 1}
                                    className={toolBtn}
                                    aria-label="Redo"
                                >
                                    <Redo2 size={14} />
                                </button>
                                <button
                                    type="button"
                                    onClick={autoBalance}
                                    className={toolBtn}
                                >
                                    Balance
                                </button>
                                <button
                                    type="button"
                                    onClick={resetDesign}
                                    className={toolBtn}
                                >
                                    <RotateCcw size={13} />
                                </button>
                                <button
                                    type="button"
                                    onClick={toggleSymmetry}
                                    className={`${toolBtn} ${symmetry ? toolBtnActive : ""}`}
                                >
                                    Sym
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setSnap((prev) => !prev)}
                                    className={`${toolBtn} ${snap ? toolBtnActive : ""}`}
                                >
                                    Snap
                                </button>
                            </div>
                        </div>

                        {selectedStripe && (
                            <motion.div
                                initial={{ opacity: 0, y: 6 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="mt-4 flex flex-col gap-4 border-t border-border pt-4 sm:flex-row sm:items-end sm:justify-between"
                            >
                                <div className="flex items-center gap-3">
                                    <span
                                        className="size-9 border border-border"
                                        style={{
                                            backgroundColor: selectedStripe.color,
                                        }}
                                    />
                                    <div>
                                        <p className="text-[10px] tracking-[0.16em] text-muted-foreground uppercase">
                                            Selected stripe
                                        </p>
                                        <p className="mt-0.5 font-mono text-sm text-foreground">
                                            {selectedStripe.color}
                                        </p>
                                    </div>
                                </div>
                                <div className="sm:w-40">
                                    <label className="text-[10px] tracking-[0.16em] text-muted-foreground uppercase">
                                        Width mm
                                    </label>
                                    <input
                                        type="number"
                                        min="0.5"
                                        step={snap ? "0.5" : "0.1"}
                                        value={Number(selectedWidth.toFixed(2))}
                                        onChange={(e) =>
                                            changeStripeWidth(e.target.value)
                                        }
                                        className={fieldClass}
                                    />
                                </div>
                            </motion.div>
                        )}

                        {message && (
                            <p className="mt-3 text-sm text-primary">{message}</p>
                        )}
                    </div>
                </div>

                {/* Right rail */}
                <aside className="order-3 border-t border-border lg:self-start lg:border-t-0 lg:border-l">
                    <div className="space-y-6 px-4 pt-0 pb-6 lg:sticky lg:top-[8.75rem] lg:max-h-[calc(100vh-9rem)] lg:overflow-y-auto sm:px-5">
                        <div>
                            <div className="flex items-center justify-between border-b border-border py-3">
                                <p className="text-[11px] font-medium tracking-[0.2em] text-muted-foreground uppercase">
                                    Stripes
                                </p>
                                <div className="flex gap-1">
                                    <button
                                        type="button"
                                        onClick={addStripe}
                                        className="flex size-7 items-center justify-center text-foreground transition hover:bg-muted"
                                        aria-label="Add stripe"
                                    >
                                        <Plus size={14} />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={removeStripe}
                                        className="flex size-7 items-center justify-center text-muted-foreground transition hover:bg-muted hover:text-foreground"
                                        aria-label="Remove stripe"
                                    >
                                        <Minus size={14} />
                                    </button>
                                </div>
                            </div>
                            <ul className="mt-3 space-y-1">
                                {design.stripes.map((stripe, i) => {
                                    const mm = (
                                        (stripe.width / 100) *
                                        design.width
                                    ).toFixed(1);
                                    const selected =
                                        design.selectedId === stripe.id;
                                    return (
                                        <li key={stripe.id}>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    selectStripe(stripe.id)
                                                }
                                                className={`flex w-full items-center gap-3 px-2 py-2 text-left transition ${
                                                    selected
                                                        ? "bg-muted"
                                                        : "hover:bg-muted/50"
                                                }`}
                                            >
                                                <span
                                                    className="size-5 shrink-0 border border-border"
                                                    style={{
                                                        backgroundColor:
                                                            stripe.color,
                                                    }}
                                                />
                                                <span className="min-w-0 flex-1">
                                                    <span className="block text-xs text-foreground">
                                                        Stripe {i + 1}
                                                    </span>
                                                    <span className="block font-mono text-[10px] text-muted-foreground">
                                                        {stripe.color} · {mm} mm
                                                    </span>
                                                </span>
                                            </button>
                                        </li>
                                    );
                                })}
                            </ul>
                        </div>

                        <div>
                            <p className="text-[11px] font-medium tracking-[0.2em] text-muted-foreground uppercase">
                                Palette
                            </p>
                            <div className="mt-3 grid grid-cols-6 gap-1.5">
                                {palette.map((color) => (
                                    <button
                                        key={color}
                                        type="button"
                                        title={color}
                                        onClick={() => applyColor(color)}
                                        className={`aspect-square border border-border transition hover:scale-105 ${
                                            selectedStripe?.color === color
                                                ? "ring-2 ring-foreground ring-offset-1 ring-offset-background"
                                                : ""
                                        }`}
                                        style={{ backgroundColor: color }}
                                    />
                                ))}
                            </div>
                            <div className="mt-3 flex items-center gap-2">
                                <input
                                    type="color"
                                    value={customColor}
                                    onChange={(e) => {
                                        setCustomColor(e.target.value);
                                        setCustomHex(e.target.value);
                                    }}
                                    className="h-8 w-8 cursor-pointer border-0 bg-transparent p-0"
                                />
                                <input
                                    type="text"
                                    value={customHex}
                                    onChange={(e) =>
                                        setCustomHex(e.target.value)
                                    }
                                    placeholder="#FF0000"
                                    className="h-8 min-w-0 flex-1 border-0 border-b border-border bg-transparent px-0 font-mono text-sm outline-none focus:border-primary"
                                />
                                <button
                                    type="button"
                                    onClick={() => {
                                        if (
                                            /^#[0-9A-Fa-f]{6}$/.test(customHex)
                                        ) {
                                            applyColor(customHex);
                                        } else {
                                            setMessage(
                                                "Enter a valid HEX color, e.g. #FF0000."
                                            );
                                        }
                                    }}
                                    className="text-[11px] font-medium tracking-[0.12em] text-foreground uppercase transition hover:text-primary"
                                >
                                    Apply
                                </button>
                            </div>
                        </div>

                        <div>
                            <p className="text-[11px] font-medium tracking-[0.2em] text-muted-foreground uppercase">
                                Templates
                            </p>
                            <div className="mt-3 space-y-1">
                                {templates.map((template) => (
                                    <button
                                        key={template.name}
                                        type="button"
                                        onClick={() => loadTemplate(template)}
                                        className="group flex w-full items-center gap-3 px-1 py-2 text-left transition hover:bg-muted/40"
                                    >
                                        <span className="flex h-7 w-10 shrink-0 overflow-hidden border border-border">
                                            {normalizeStripes(
                                                template.stripes.map((s, i) => ({
                                                    ...s,
                                                    id: i,
                                                }))
                                            ).map((s, i) => (
                                                <span
                                                    key={i}
                                                    className="h-full"
                                                    style={{
                                                        backgroundColor: s.color,
                                                        width: `${s.width}%`,
                                                    }}
                                                />
                                            ))}
                                        </span>
                                        <span className="min-w-0">
                                            <span className="block text-sm text-foreground">
                                                {template.name}
                                            </span>
                                            <span className="block text-[10px] text-muted-foreground">
                                                {template.width} mm ·{" "}
                                                {template.country}
                                            </span>
                                        </span>
                                    </button>
                                ))}
                                {savedTemplates.map((template, index) => (
                                    <button
                                        key={`${template.name}-${index}`}
                                        type="button"
                                        onClick={() => loadTemplate(template)}
                                        className="flex w-full items-center gap-3 px-1 py-2 text-left text-sm transition hover:bg-muted/40"
                                    >
                                        <span className="text-foreground">
                                            {template.name}
                                        </span>
                                        <span className="text-[10px] text-muted-foreground">
                                            Saved
                                        </span>
                                    </button>
                                ))}
                            </div>
                            <div className="mt-3 flex items-end gap-2">
                                <input
                                    type="text"
                                    value={templateName}
                                    onChange={(e) =>
                                        setTemplateName(e.target.value)
                                    }
                                    placeholder="Save as…"
                                    className={`${fieldClass} flex-1`}
                                />
                                <button
                                    type="button"
                                    onClick={saveTemplate}
                                    className="shrink-0 pb-1 text-[11px] font-medium tracking-[0.12em] text-foreground uppercase transition hover:text-primary"
                                >
                                    Save
                                </button>
                            </div>
                        </div>

                        <div>
                            <p className="text-[11px] font-medium tracking-[0.2em] text-muted-foreground uppercase">
                                Export
                            </p>
                            <div className="mt-3 flex flex-col gap-1">
                                <button
                                    type="button"
                                    onClick={exportJSON}
                                    className="flex items-center gap-2 py-2 text-left text-sm text-muted-foreground transition hover:text-foreground"
                                >
                                    <Download size={14} strokeWidth={1.5} />
                                    Manufacturing JSON
                                </button>
                                <button
                                    type="button"
                                    onClick={exportSVG}
                                    className="flex items-center gap-2 py-2 text-left text-sm text-muted-foreground transition hover:text-foreground"
                                >
                                    <Download size={14} strokeWidth={1.5} />
                                    SVG preview
                                </button>
                            </div>
                        </div>
                    </div>
                </aside>
            </div>
        </section>
    );
}
