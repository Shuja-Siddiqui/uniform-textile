"use client"
import { Button } from "@/components/ui/button"
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { useState } from "react"
import { Field, FieldGroup } from "@/components/ui/field"
import { createCategory } from "../../lib/api/categories"
import { editCategory } from "../../lib/api/categories"
import { Label } from "@/components/ui/label"
import { Pencil } from "lucide-react"
import { useEffect } from "react"
import { getCategory } from "../../lib/api/categories"
import { createSubCategory } from "../../lib/api/subcategories"
import { getSubCategory } from "../../lib/api/subcategories"
import { editSubCategory } from "../../lib/api/subcategories"
import { toast } from "sonner"
export function DialogDemo({ variant, product, category, data, refreshData, categoryData }) {
    const [form, setForm] = useState({ title: "", discription: "", })
    const [subForm, setSubForm] = useState({
        title: "",
        categoryId: "",
        parentCategory: "",
        discription: "",
    });
    const [PreviewUrl, setPreviewUrl] = useState()
    const [ImageFile, setImageFile] = useState()
    const [categorydata, setCategory] = useState()
    const [categoryId, setCategoryId] = useState()

    useEffect(() => {
        if (variant === "editcategory" && product) {
            setForm({
                title: product.title,
                description: product.discription,

            });

            setPreviewUrl(product.img);
            setImageFile(null);
        }
    }, [])

    useEffect(() => {
        if (variant === "editSubcategory" && data) {
            setSubForm({
                title: data.title,
                parentCategory: data.parentcategory,
                categoryId: data.categoryId || "",
                discription: data.discription,
            });
        }
    }, [variant, data]);


    function handleChange(e) {
        const { name, value } = e.target;

        setForm((prev) => ({
            ...prev,
            [name]: value,
        }));
    }




    const handleSubChange = (e) => {
        const { name, value } = e.target;

        if (name === "parentCategory") {
            const selectedCategory = categorydata?.find((cat) => cat.title === value);
            setSubForm((prev) => ({
                ...prev,
                parentCategory: value,
                categoryId: selectedCategory ? selectedCategory.id : "",
            }));
        } else {
            setSubForm((prev) => ({
                ...prev,
                [name]: value,
            }));
        }
    };


    // create category
    async function craetecategory(e) {
        e.preventDefault();

        if (!String(form.title ?? "").trim()) {
            toast.error("Category name is required.");
            return;
        }

        try {
            const categorydata = await createCategory(
                form.title.trim(),
                form.discription
            );

            await categoryData?.()
            setForm({
                title: "",
                discription: ""
            });
            toast.success(' Category  Add successfully!')



        } catch (error) {
            console.error("Error creating category:", error);
        } finally {
            toast.success(' Category  Add successfully!')
        }
    }
    // get Subcategory

    async function getSubdata() {
        try {
            const data = await getSubCategory();



            return data;
        } catch (error) {
            console.error("Error fetching subcategories:", error);
            return [];
        }
    }

    useEffect(() => {
        getSubdata();
    }, []);




    // Create Subcategory
    async function subCategory(e) {

        e.preventDefault();

        try {
            const data = await createSubCategory(
                subForm.title,
                subForm.parentCategory,
                subForm.discription,
                subForm.categoryId
            );

            if (!data) {
                console.error("Subcategory creation failed");
                return;
            }

            await refreshData?.()

            setSubForm({ title: "", parentCategory: "", categoryId: "", discription: "" });

        } catch (error) {
            console.error("Error creating subcategory:", error);
        } finally {
            toast.success('Sub Category  Add successfully!')
        }
    }

    // update category

    async function editcategory(e) {
        e.preventDefault()
        if (!String(form.title ?? "").trim()) {
            toast.error("Category name is required.");
            return;
        }
        const editdata = await editCategory(
            product.id,
            form.title.trim(),
            form.discription
        )

        setForm({
            title: "",
            discription: ""
        });
        await category


    }

    // update subcategory 

    async function editSubcategory(e) {
        e.preventDefault()
        const editdata = await editSubCategory(
            data.id,
            subForm.title,
            subForm.discription,
            subForm.parentCategory,

        )
        await refreshData?.()
        setSubForm({
            title: "",
            parentCategory: "",
            discription: "",
        });
        toast.success('Sub Category  Add successfully!')


    }

    // get category

    async function getdata() {
        const data = await getCategory()
        const dataId = data.id
        setCategoryId(dataId)
        setCategory(data)
    }
    useEffect(() => { getdata() }, [])

    return (
        <div>
            {variant === "addcategory" ?
                <Dialog >
                    <form >
                        <DialogTrigger render={<Button className="bg-primary cursor-pointer text-white font-bold px-6">Add Category</Button>} />
                        <DialogContent className="sm:max-w-md ">
                            <DialogHeader >
                                <DialogTitle className="text-foreground">Add New Category</DialogTitle>
                            </DialogHeader>
                            <FieldGroup>
                                <Field className="flex flex-col ">
                                    <Label htmlFor="name-1" className="text-muted-foreground">Category Name</Label>
                                    <input value={form.title} name="title" onChange={handleChange} type="text" required className="border rounded-lg border-border px-3 py-2 w-full max-w-full" placeholder="e.g. Campaign Ribbons" />
                                </Field>
                                <Field className="flex flex-col ">
                                    <Label htmlFor="name-1" className="text-muted-foreground">Description (optional)</Label>
                                    <textarea value={form.discription} name="discription" onChange={handleChange} type="text" className="border rounded-lg border-border px-3 py-2 w-full max-w-full" placeholder="Short description for this product category..." />
                                </Field>
                            </FieldGroup>
                            <div className="">
                                <DialogClose render={<Button variant="outline" className="">Cancel</Button>} />
                                <button type="button" onClick={craetecategory} className="bg-primary ml-4 rounded-lg hover:bg-primary py-2  cursor-pointer text-white text-center font-bold  px-6 sm:px-10">Create Category</button>
                            </div>


                        </DialogContent>
                    </form>
                </Dialog> : variant === "editcategory" ?
                    <Dialog >
                        <form >
                            <DialogTrigger render={<button

                                className="flex cursor-pointer gap-1 rounded-lg hover:bg-brand-wash px-2 py-1 text-accent-foreground ml-4 border border-border  mt-1"
                            >
                                <Pencil className="w-4" />

                            </button>} />
                            <DialogContent className="sm:max-w-md ">
                                <DialogHeader >
                                    <DialogTitle className="text-foreground">Edit Category</DialogTitle>

                                </DialogHeader>
                                <FieldGroup>
                                    <Field className="flex flex-col ">
                                        <Label htmlFor="name-1" className="text-muted-foreground">Category Name</Label>
                                        <input value={form.title} name="title" onChange={handleChange} type="text" required className="border rounded-lg border-border px-3 py-2 w-full max-w-full" placeholder="e.g. Campaign Ribbons" />
                                    </Field>
                                    <Field className="flex flex-col ">
                                        <Label htmlFor="name-1" className="text-muted-foreground">Description (optional)</Label>
                                        <textarea value={form.discription} name="discription" onChange={handleChange} type="text" className="border rounded-lg border-border px-3 py-2 w-full max-w-full" placeholder="Short description for this product category..." />
                                    </Field>
                                </FieldGroup>
                                <div className="">
                                    <DialogClose render={<Button variant="outline" className="">Cancel</Button>} />
                                    <button type="button" onClick={editcategory} className="bg-primary ml-4 rounded-lg hover:bg-primary py-2  cursor-pointer text-white text-center font-bold  px-6 sm:px-10">Update Category</button>
                                </div>


                            </DialogContent>
                        </form>
                    </Dialog> : variant === "editSubcategory" ?
                        <Dialog >
                            <form >
                                <DialogTrigger render={<button

                                    className="flex cursor-pointer gap-1 rounded-lg hover:bg-brand-wash px-2 py-1 text-accent-foreground"
                                >
                                    <Pencil className="w-4" />

                                </button>} />
                                <DialogContent className="sm:max-w-md ">
                                    <DialogHeader >
                                        <DialogTitle className="text-foreground">Edit SubCategory</DialogTitle>

                                    </DialogHeader>
                                    <FieldGroup>

                                        <Field className="flex flex-col">
                                            <Label htmlFor="parent_category" className="text-muted-foreground">
                                                Parent Category *
                                            </Label>

                                            <select

                                                name="parentCategory"
                                                value={subForm.parentCategory}
                                                onChange={handleSubChange}
                                                className="border rounded-lg border-border px-3 py-2 w-full max-w-full"
                                            >
                                                <option value="">Select Parent Category</option>

                                                {categorydata?.map((data) => (
                                                    <option key={data.id} value={data.title}>
                                                        {data.title}
                                                    </option>
                                                ))}
                                            </select>
                                        </Field>


                                        <Field className="flex flex-col">
                                            <Label htmlFor="title" className="text-muted-foreground">
                                                Subcategory Name *
                                            </Label>

                                            <input

                                                type="text"
                                                name="title"
                                                value={subForm.title}
                                                onChange={handleSubChange}
                                                className="border rounded-lg border-border px-3 py-2 w-full max-w-full"
                                                placeholder="Enter subcategory name..."
                                            />
                                        </Field>


                                        <Field className="flex flex-col">
                                            <Label htmlFor="discription" className="text-muted-foreground">
                                                Description (optional)
                                            </Label>

                                            <textarea

                                                name="discription"
                                                value={subForm.discription}
                                                onChange={handleSubChange}
                                                className="border rounded-lg border-border px-3 py-2 w-full max-w-full"
                                                placeholder="Short description..."
                                            />
                                        </Field>
                                    </FieldGroup>
                                    <div className="">
                                        <DialogClose render={<Button variant="outline" className="">Cancel</Button>} />
                                        <button type="button" onClick={editSubcategory} className="bg-primary ml-4 rounded-lg hover:bg-primary py-2  cursor-pointer text-white text-center font-bold  px-6 sm:px-10">Update Category</button>
                                    </div>


                                </DialogContent>
                            </form>
                        </Dialog> : variant === "addSubcategory" ?
                            <Dialog >

                                <form >
                                    <DialogTrigger render={<Button className="bg-primary cursor-pointer text-white font-bold px-6">Add SubCategory</Button>} />
                                    <DialogContent className="sm:max-w-md ">
                                        <DialogHeader >
                                            <DialogTitle className="text-foreground">Add New SubCategory</DialogTitle>
                                        </DialogHeader>
                                        <FieldGroup>

                                            <Field className="flex flex-col">
                                                <Label htmlFor="parent_category" className="text-muted-foreground">
                                                    Parent Category *
                                                </Label>

                                                <select

                                                    name="parentCategory"
                                                    value={subForm.parentCategory}
                                                    onChange={handleSubChange}
                                                    className="border rounded-lg border-border px-3 py-2 w-full max-w-full"
                                                >
                                                    <option value="">Select Parent Category</option>

                                                    {categorydata?.map((data) => (
                                                        <option key={data.id} value={data.title}>
                                                            {data.title}
                                                        </option>
                                                    ))}
                                                </select>
                                            </Field>


                                            <Field className="flex flex-col">
                                                <Label htmlFor="title" className="text-muted-foreground">
                                                    Subcategory Name *
                                                </Label>

                                                <input

                                                    type="text"
                                                    name="title"
                                                    value={subForm.title}
                                                    onChange={handleSubChange}
                                                    className="border rounded-lg border-border px-3 py-2 w-full max-w-full"
                                                    placeholder="Enter subcategory name..."
                                                />
                                            </Field>


                                            <Field className="flex flex-col">
                                                <Label htmlFor="discription" className="text-muted-foreground">
                                                    Description (optional)
                                                </Label>

                                                <textarea

                                                    name="discription"
                                                    value={subForm.discription}
                                                    onChange={handleSubChange}
                                                    className="border rounded-lg border-border px-3 py-2 w-full max-w-full"
                                                    placeholder="Short description..."
                                                />
                                            </Field>
                                        </FieldGroup>

                                        <div className="flex">
                                            <DialogClose render={<Button variant="outline" className="">Cancel</Button>} />
                                            <div >
                                                <button
                                                    type="button"
                                                    onClick={subCategory}

                                                    className="bg-primary ml-4 rounded-lg hover:bg-primary py-2 cursor-pointer text-white text-center font-bold px-6 sm:px-8"
                                                >
                                                    Create Sub Category
                                                </button>
                                            </div>
                                        </div>


                                    </DialogContent>
                                </form>

                            </Dialog> : ""
            }

        </div>
    )
}
