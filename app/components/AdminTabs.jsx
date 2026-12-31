"use client"

import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"
import {
    Tabs,
    TabsContent,
    TabsList,
    TabsTrigger,
} from "@/components/ui/tabs"
import { allProductData } from "../../lib/api/products"
import { deleteProduct } from "../../lib/api/products"
import { Plus } from "lucide-react"
import { useState, useEffect } from "react"
import { getProducts } from "../../lib/api/products"
import { Pencil } from "lucide-react"
import AddProductForm from "./AddProductForm"
import { DialogDemo } from "./CategoryForm"
import { getCategory } from "../../lib/api/categories"
import { deleteCategory } from "../../lib/api/categories"
import { getSubCategory } from "../../lib/api/subcategories"
import { deleteSubCategory } from "../../lib/api/subcategories"
import { getOrder, updateOrderStatus } from "../../lib/api/orders"
import { KeyIcon } from "lucide-react"
import {
    CatalogOrderCard,
    CustomRibbonOrderCard,
    ReferenceOrderCard,
} from "./AdminOrderCards"
import { getOrderItem } from "../../lib/api/order-items"
import { get_reference_data, update_reference_status } from "../../lib/api/reference-image"
import { RingLoader } from "react-spinners"
import { AlertDialogDemo } from "./DeleteDialogbox"
import { get_Order_custom_form, update_custom_form_status } from "../../lib/api/custom-ribbon-form"
import { toast } from "sonner"


const optionData = [
    "pending review", "design approved", "production quote sent", "payment confirmed", "active manufacturing", "dispatched", "completed", "cancelled"
]

export function TabsDemo() {
    const [productStock, setProductStock] = useState([])
    const [isOpen, setIsOpen] = useState(false);
    const [customOrders, setCustomOrder] = useState()
    const [loading, setLoading] = useState(false)
    const [isOpenEdit, setIsOpenEdit] = useState(false);
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [category, setCategory] = useState([])
    const [subCategory, setSubCategory] = useState([])
    const [orderCustomer, getorderCustomer] = useState()
    const [orderItem, setOrderItem] = useState()
    const [formPassword, setFormPassword] = useState({
        currentPassword: "",
        newPassword: "",
        confirmPassword: ""
    });

    const [orderStatus, setOrderStatus] = useState({})
    const [totalPages, setTotalPages] = useState(1);
    const [customOrderDetail, setCustomOrderDetail] = useState("")
    const [paginationProduct, setPagination] = useState(1);
    const [products, setProducts] = useState([])

    const id = Array.isArray(productStock) ? productStock.map((data) => data.id) : [];

    // get detail of custom 

    async function handleDetailOfCustom() {
        const data = await get_Order_custom_form()
        setCustomOrderDetail(data)
    }
    useEffect(() => { handleDetailOfCustom() }, [])

    // all products 

    async function allProducts() {
        const data = await allProductData()
        setProducts(data)
    }
    useEffect(() => { allProducts() }, [])

    // get order items

    async function getItemOrder() {
        const data = await getOrderItem()
        setOrderItem(data)
    }
    useEffect(() => { getItemOrder() }, [])

    // update passowrd


    async function passwordUpdate(e) {
        e.preventDefault();

        if (!formPassword.currentPassword) {
            toast.error("Enter your current password.");
            return;
        }

        if (formPassword.newPassword.length < 8) {
            toast.error("New password must be at least 8 characters.");
            return;
        }

        if (
            formPassword.newPassword !==
            formPassword.confirmPassword
        ) {
            toast.error("New passwords do not match.");
            return;
        }

        try {
            setLoading(true);

            const response = await fetch("/api/auth", {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    currentPassword: formPassword.currentPassword,
                    newPassword: formPassword.newPassword,
                }),
            });

            const result = await response.json();

            if (!response.ok || !result.success) {
                toast.error(
                    result.message || "Password update failed."
                );
                return;
            }

            setFormPassword({
                currentPassword: "",
                newPassword: "",
                confirmPassword: "",
            });

            toast.success("Password updated successfully!");

        } catch (error) {
            console.error("Password update error:", error);
            toast.error("Failed to update password.");

        } finally {
            setLoading(false);
        }
    }

    // handle value

    const handlePasswordValues = (e) => {
        const { name, value } = e.target;

        setFormPassword((prev) => ({
            ...prev,
            [name]: value,
        }));
    };


    // get products 
    async function getProduct() {
        try {
            setLoading(true)
            const product = await getProducts(10, paginationProduct)
            setProductStock(product?.products)
            setTotalPages(product?.totalPages)
        } catch (error) {
            console.error(error)
        } finally {
            setLoading(false)
        }
    }

    async function refreshCatalog() {
        await Promise.all([getProduct(), allProducts()])
    }

    function findCatalogProduct(productId) {
        const catalog = Array.isArray(products) && products.length ? products : productStock
        return Array.isArray(catalog)
            ? catalog.find((product) => String(product.id) === String(productId))
            : undefined
    }

    async function persistStatus(kind, id, status) {
        const key = `${kind}-${id}`
        setOrderStatus((prev) => ({
            ...prev,
            [key]: status
        }))

        try {
            if (kind === "order") {
                await updateOrderStatus(id, status)
                getorderCustomer((prev) => Array.isArray(prev) ? prev.map((row) => row.id === id ? { ...row, status } : row) : prev)
            } else if (kind === "ref") {
                await update_reference_status(id, status)
                setCustomOrder((prev) => Array.isArray(prev) ? prev.map((row) => row.id === id ? { ...row, status } : row) : prev)
            } else if (kind === "form") {
                await update_custom_form_status(id, status)
                setCustomOrderDetail((prev) => Array.isArray(prev) ? prev.map((row) => row.id === id ? { ...row, status } : row) : prev)
            }
            toast.success("Order status updated")
        } catch (error) {
            console.error("Status update failed:", error)
            toast.error("Could not save order status")
        }
    }

    // GET category
    async function getcategory() {

        try {
            setLoading(true)
            const category = await getCategory()
            setCategory(category)
        } catch (error) {
            console.error(error)
        } finally {
            setLoading(false)
        }


    }

    useEffect(() => { getcategory() }, [])

    // get subcategory

    async function getsubdata() {
        try {
            setLoading(true)
            const data = await getSubCategory()
            setSubCategory(data)
        } catch (error) {
            console.error(error)
        } finally {
            setLoading(false)
        }

    }

    useEffect(() => { getsubdata() }, [])

    // Open Add Form
    function openDrop() {
        setIsOpen(true);
        setIsOpenEdit(false);
    }

    // Close Add Form
    function closeDrop() {
        setIsOpen(false);
    }

    // Open Edit Form
    function openDropEdit(product) {
        setSelectedProduct(product);
        setIsOpenEdit(true);
        setIsOpen(false);
    }

    // Close Edit Form
    function closeDropEdit() {
        setIsOpenEdit(false);
        setSelectedProduct(null);
    }

    async function deletedata(id) {
        await deleteProduct(id);
        await getProduct();
    }

    // delete category

    async function delete_category(id) {
        await deleteCategory(id)
        await getcategory()
    }

    // delete sub category
    async function deletesubcategory(id) {
        await deleteSubCategory(id)
        await getsubdata()

    }

    // get orders of customer

    async function orderOfCustomer() {
        try {
            setLoading(true)
            const data = await getOrder()
            getorderCustomer(data)
        } catch (error) {
            console.error(error)
        } finally {
            setLoading(false)
        }

    }
    useEffect(() => { orderOfCustomer() }, [])

    useEffect(() => { getProduct() }, [paginationProduct])

    // get custom order data 

    async function customOrder() {
        try {
            setLoading(true)
            const data = await get_reference_data()
            setCustomOrder(data)
        } catch (error) {
            console.error(error)
        } finally {
            setLoading(false)
        }

    }
    useEffect(() => { customOrder() }, [])


    return (
        <div>

            <Tabs defaultValue="overview" className="w-full">
                <TabsList className="h-auto w-full flex-wrap justify-start gap-1 rounded-2xl bg-muted p-1.5">
                    <TabsTrigger value="overview" className="rounded-xl px-3 py-2 text-xs font-semibold tracking-wide uppercase data-active:bg-card data-active:shadow-sm">Subcategories</TabsTrigger>
                    <TabsTrigger value="analytics" className="rounded-xl px-3 py-2 text-xs font-semibold tracking-wide uppercase data-active:bg-card data-active:shadow-sm">Orders</TabsTrigger>
                    <TabsTrigger value="reports" className="rounded-xl px-3 py-2 text-xs font-semibold tracking-wide uppercase data-active:bg-card data-active:shadow-sm">Products ({products?.length})</TabsTrigger>
                    <TabsTrigger value="settings" className="rounded-xl px-3 py-2 text-xs font-semibold tracking-wide uppercase data-active:bg-card data-active:shadow-sm">Categories</TabsTrigger>
                    <TabsTrigger value="sub" className="rounded-xl px-3 py-2 text-xs font-semibold tracking-wide uppercase data-active:bg-card data-active:shadow-sm">Settings</TabsTrigger>
                    <TabsTrigger value="sub1" className="rounded-xl px-3 py-2 text-xs font-semibold tracking-wide uppercase data-active:bg-card data-active:shadow-sm">CUSTOM RIBBONS Blueprints ({(customOrders?.length || 0) + (Array.isArray(customOrderDetail) ? customOrderDetail.length : 0)})</TabsTrigger>
                    {/* <TabsTrigger value="sub2" className="uppercase text-foreground text-md font-extralight py-15 px-2">site settings</TabsTrigger> */}

                </TabsList>
                <TabsContent value="overview">

                    {loading && !subCategory?.length ?
                        <div className="flex justify-center mt-50 items-center">
                            <RingLoader className=" " />
                        </div>
                        :
                        <>
                            <div className="mx-0 mt-8 flex flex-col gap-4 sm:mx-3 sm:flex-row sm:items-start sm:justify-between" >
                                <div className="flex flex-col ">
                                    <h1 className="uppercase text-foreground text-lg font-bold">SUB CATEGORY MANAGEMENT ({subCategory?.length}) </h1>
                                    <p className="text-muted-foreground text-sm">Create,edit,and remove product categories used in the catalog.</p>
                                </div>
                                <div>
                                    <DialogDemo variant="addSubcategory" refreshData={getsubdata} />
                                </div>

                            </div>


                            <div>
                                <div className="overflow-x-auto rounded-xl mt-10 border border-border bg-card shadow-sm">
                                    <table className="w-full border-collapse text-left text-sm text-muted-foreground">
                                        <thead className="border-b border-border bg-muted/75 text-xs font-semibold uppercase  text-muted-foreground">
                                            <tr>

                                                <th className="px-6 py-4">TITLE</th>
                                                <th className="px-6 py-4">DISCRIPTION</th>
                                                <th className="px-6 py-4 ">Parent_category</th>
                                                <th className="px-6 py-4">PRODUCTS</th>

                                                <th className="px-6 py-4 ">Stock Action</th>


                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-200">
                                            {subCategory?.map((data) => (
                                                <tr
                                                    key={data.id}
                                                    className="transition-colors  duration-150 hover:bg-muted/80"
                                                >


                                                    <td className="whitespace-nowrap px-6 py-4 font-mono text-xs font-medium text-muted-foreground">
                                                        {data.title}
                                                    </td>

                                                    <td className="whitespace-nowrap px-6 py-4 text-foreground">
                                                        {data.discription || <span className="text-muted-foreground">None</span>}
                                                    </td>




                                                    <td className="whitespace-nowrap px-6 py-4  font-semibold text-foreground">
                                                        {data.parentcategory}
                                                    </td>

                                                    <td className="whitespace-nowrap  py-4 text-left pl-12 font-semibold text-foreground">
                                                        {data.product || <span className="text-muted-foreground">None</span>}
                                                    </td>

                                                    <td>
                                                        <div className="flex gap-2 ml-5  ">
                                                            <div className="border border-border rounded-lg h-8 mt-1">
                                                                <DialogDemo variant="editSubcategory" data={data} />
                                                            </div>


                                                            <button

                                                                className="flex gap-1 cursor-pointer rounded-lg  px-2 py-1 text-accent-foreground "
                                                            >


                                                                <AlertDialogDemo id={data.id} Ondelete=
                                                                    {deletesubcategory} variant="deleteSub" />
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </>}


                </TabsContent>
                <TabsContent value="analytics">
                    {loading && !orderCustomer?.length ?
                        <div className="flex justify-center mt-50 items-center">
                            <RingLoader />
                        </div>
                        :
                        <>
                            <div className="my-8 flex flex-col gap-4">
                                <div>
                                    <h1 className="font-heading text-2xl font-semibold tracking-tight text-foreground">
                                        Catalog orders
                                        <span className="ml-2 text-muted-foreground">({orderCustomer?.length || 0})</span>
                                    </h1>
                                    <p className="mt-1 text-sm text-muted-foreground">
                                        Customer details, delivery notes, and ordered items.
                                    </p>
                                </div>

                                {Array.isArray(orderCustomer) && orderCustomer.length ? (
                                    orderCustomer.map((data) => {
                                        const matchingItems = orderItem?.filter((subdata) => subdata.order_id === data.id)
                                        const status = orderStatus[`order-${data.id}`] || data.status || "pending review"
                                        return (
                                            <CatalogOrderCard
                                                key={data.id}
                                                order={data}
                                                items={matchingItems}
                                                findProduct={findCatalogProduct}
                                                statuses={optionData}
                                                status={status}
                                                onStatusChange={(nextStatus) => persistStatus("order", data.id, nextStatus)}
                                            />
                                        )
                                    })
                                ) : (
                                    <p className="rounded-2xl border border-border bg-card p-6 text-sm text-muted-foreground">
                                        No catalog orders yet.
                                    </p>
                                )}
                            </div>
                        </>
                    }


                </TabsContent>
                <TabsContent value="reports">

                    {loading && !productStock?.length ?
                        <div className="flex justify-center mt-50 items-center">
                            <RingLoader />
                        </div>
                        :
                        <>
                            <div className="my-8 flex flex-col gap-4 sm:my-10 sm:flex-row sm:items-center sm:justify-between sm:mx-5 ">
                                <h1 className="text-xl font-bold uppercase">Active Stock listing ({products?.length})</h1>
                                <button onClick={() => openDrop()} className="flex text-center py-1.5 px-2 cursor-pointer gap-1 text-white bg-primary rounded-lg "> <Plus className="text-white w-4 f" /> Add New Award Catalog Detail</button>
                            </div>


                            {isOpen && (
                                <AddProductForm
                                    close={closeDrop}
                                    variant="add"
                                    productUpdate={refreshCatalog}
                                />
                            )}


                            {isOpenEdit && (
                                <AddProductForm
                                    close={closeDropEdit}
                                    variant="edit"
                                    product={selectedProduct}
                                    productUpdate={refreshCatalog}

                                />
                            )}

                            <div className="overflow-x-auto rounded-xl border border-border bg-card shadow-sm">
                                <table className="w-full border-collapse text-left text-sm text-muted-foreground">
                                    <thead className="border-b border-border bg-muted/75 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                        <tr>
                                            <th className="px-6 py-4">ID</th>
                                            <th className="px-6 py-4">Product</th>
                                            <th className="px-6 py-4">SKU/ID</th>
                                            <th className="px-6 py-4">Category</th>
                                            <th className="px-6 py-4">unit</th>
                                            <th className="px-6 py-4">MIN ORDER</th>
                                            <th className="px-6 py-4">LEAD TIME</th>
                                            <th className="px-6 py-4 text-right">Price</th>
                                            <th className="px-6 py-4 text-right">Stock Action</th>


                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-200">
                                        {Array.isArray(productStock) && productStock.map((data) => (
                                            <tr
                                                key={data.id}
                                                className="transition-colors duration-150 hover:bg-muted/80"
                                            >

                                                <td className="whitespace-nowrap px-6 py-4 font-mono text-xs font-medium text-muted-foreground">
                                                    #{data.id}
                                                </td>


                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-4">
                                                        <img
                                                            src={data.img}
                                                            alt={data.title}
                                                            className="h-12 w-12 shrink-0 rounded-lg border border-border object-cover shadow-xs"
                                                        />
                                                        <span className="font-medium text-foreground line-clamp-2">
                                                            {data.title}
                                                        </span>
                                                    </div>
                                                </td>

                                                <td className="whitespace-nowrap px-6 py-4 text-center">
                                                    <span
                                                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${String(data.sku_id || "").trim()
                                                            ? "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20"
                                                            : "bg-red-50 text-red-700 ring-1 ring-inset ring-red-600/20"
                                                            }`}
                                                    >
                                                        {data.sku_id}
                                                    </span>
                                                </td>

                                                <td className="whitespace-nowrap px-6 py-4 text-foreground">
                                                    {data.category || <span className="text-muted-foreground">None</span>}
                                                </td>

                                                <td className="whitespace-nowrap px-6 py-4 text-foreground">
                                                    {data.unit || <span className="text-muted-foreground">None</span>}
                                                </td>


                                                <td className="whitespace-nowrap px-6 py-4">
                                                    {data.min_order ? (
                                                        <span className="inline-flex items-center rounded-md bg-blue-50 px-2 py-1 text-xs font-medium text-blue-700 ring-1 ring-inset ring-blue-700/10">
                                                            {data.min_order}
                                                        </span>
                                                    ) : (
                                                        <span className="text-muted-foreground">None</span>
                                                    )}
                                                </td>
                                                <td className="whitespace-nowrap px-6 py-4">
                                                    {data.lead_time ? (
                                                        <span className="inline-flex items-center rounded-md bg-blue-50 px-2 py-1 text-xs font-medium text-blue-700 ring-1 ring-inset ring-blue-700/10">
                                                            {data.lead_time}
                                                        </span>
                                                    ) : (
                                                        <span className="text-muted-foreground">None</span>
                                                    )}
                                                </td>

                                                <td className="whitespace-nowrap px-6 py-4 text-muted-foreground text-right font-semibold ">
                                                    ${data.price}/ #{data.price_eur} /A${data.price_aud}
                                                </td>

                                                <td>
                                                    <div className="flex gap-2 justify-center ">
                                                        <button
                                                            onClick={() => openDropEdit(data)}
                                                            className="flex cursor-pointer gap-1 rounded-lg hover:bg-brand-wash px-2 py-1 text-accent-foreground ml-5 border border-border  h-8 mt-1"
                                                        >
                                                            <Pencil className="w-4" />

                                                        </button>
                                                        <button

                                                            className="flex gap-1 cursor-pointer rounded-lg  px-2 py-1 text-accent-foreground"
                                                        >
                                                            <AlertDialogDemo variant="deleteProduct" deleteProduct={deletedata}
                                                                idProduct={data.id} />


                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </>
                    }
                    <div className="mb-10">
                        {totalPages >= 1 && (
                            <div className="mt-10 mb-4 flex flex-wrap items-center justify-center gap-2 sm:mt-15 sm:mr-10 sm:justify-end">


                                {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                                    (page) => (
                                        <button
                                            key={page}
                                            onClick={() => setPagination(page)}
                                            className={`cursor-pointer px-3 py-1 rounded-md font-bold ${paginationProduct === page
                                                ? "bg-primary text-primary-foreground"
                                                : "bg-muted text-foreground"
                                                }`}
                                        >
                                            {page}
                                        </button>
                                    )
                                )}



                            </div>



                        )}
                    </div>

                </TabsContent>
                <TabsContent value="settings" >

                    {loading && !category?.length ?
                        <div className="flex justify-center mt-50 items-center">
                            <RingLoader />
                        </div>
                        :
                        <>
                            <div className="mx-0 mt-8 flex flex-col gap-4 sm:mx-3 sm:flex-row sm:items-start sm:justify-between" >
                                <div className="flex flex-col ">
                                    <h1 className="uppercase text-foreground text-lg font-bold">CATEGORY MANAGEMENT ({category.length})</h1>
                                    <p className="text-muted-foreground text-sm">Create,edit,and remove product categories used in the catalog.</p>
                                </div>
                                <div>
                                    <DialogDemo variant="addcategory" categoryData={getcategory} />


                                </div>

                            </div>


                            <div>
                                <div className="overflow-x-auto rounded-xl mt-10 border border-border bg-card shadow-sm">
                                    <table className="w-full border-collapse text-left text-sm text-muted-foreground">
                                        <thead className="border-b border-border bg-muted/75 text-xs font-semibold uppercase  text-muted-foreground">
                                            <tr>
                                                <th className="px-6 py-4">ID</th>
                                                <th className="px-6 py-4">TITLE</th>
                                                <th className="px-6 py-4">DISCRIPTION</th>
                                                <th className="px-6 py-4">PRODUCTS</th>
                                                <th className="px-6 py-4 ">Stock Action</th>


                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-200">
                                            {category.map((data) => (
                                                <tr
                                                    key={data.id}
                                                    className="transition-colors  duration-150 hover:bg-muted/80"
                                                >
                                                    <td className="whitespace-nowrap px-6 py-4 font-mono text-xs font-medium text-muted-foreground">
                                                        #{data.id}
                                                    </td>

                                                    <td className="whitespace-nowrap px-6 py-4 font-mono text-xs font-medium text-muted-foreground">
                                                        {data.title}
                                                    </td>

                                                    <td className="whitespace-nowrap px-6 py-4 text-foreground">
                                                        {data.discription || <span className="text-muted-foreground">None</span>}
                                                    </td>





                                                    <td className="whitespace-nowrap px-6 py-4 text-right font-semibold text-foreground">
                                                        {data.product}
                                                    </td>

                                                    <td>
                                                        <div className="flex gap-2  ">
                                                            <DialogDemo variant="editcategory" product={data} />

                                                            <button

                                                                className="flex gap-1 cursor-pointer rounded-lg px-2 py-1 text-accent-foreground "
                                                            >
                                                                <AlertDialogDemo variant="deleteCategory"
                                                                    deleteParent={delete_category}
                                                                    idCategory={data.id} />
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>

                        </>
                    }

                </TabsContent>
                <TabsContent value="sub" >
                            <div className="px-3 py-3">
                                <div className="flex flex-col gap-1">

                                    <h1 className="uppercase text-foreground font-bold text-lg">site settings</h1>
                                    <p className="text-muted-foreground">Configure storefront content controlled from the admin panel.</p>
                                </div>

                                <div className="overflow-x-auto rounded-xl w-full max-w-3xl mt-10 border border-border bg-card shadow-sm px-5 py-5">
                                    <div className="flex  gap-2">
                                        <div className="border border-brand-accent text-center bg-brand-wash px-1.5 py-2 h-11 mt-1 rounded-lg"><KeyIcon className="text-brand-accent-soft " /></div>
                                        <div>
                                            <h1 className="text-foreground font-bold text-lg flex  gap-2"> Change Password</h1>
                                            <p className="text-muted-foreground">Update the password for your admin account.</p>
                                        </div>

                                    </div>
                                    <div className="mt-5">
                                        <form action="" >
                                            <div className="flex flex-col gap-1">
                                                <label htmlFor="currentPassword" className="text-sm text-muted-foreground">Current Password</label>
                                                <input
                                                    id="currentPassword"
                                                    type="password"
                                                    className="h-10 w-full px-2 border border-border rounded-lg"
                                                    placeholder="Enter current password"
                                                    value={formPassword.currentPassword}
                                                    name="currentPassword"
                                                    onChange={handlePasswordValues}
                                                    autoComplete="current-password"
                                                />
                                            </div>

                                            <div className="flex flex-col gap-3 mt-4 sm:flex-row">
                                                <div className="flex flex-1 flex-col gap-1">
                                                    <label htmlFor="newPassword" className="text-sm text-muted-foreground">New Password</label>
                                                    <input
                                                        id="newPassword"
                                                        type="password"
                                                        className="h-10 w-full px-2 border border-border rounded-lg"
                                                        placeholder="Enter new password"
                                                        value={formPassword.newPassword}
                                                        name="newPassword"
                                                        onChange={handlePasswordValues}
                                                        autoComplete="new-password"
                                                    />
                                                </div>

                                                <div className="flex flex-1 flex-col gap-1">
                                                    <label htmlFor="confirmPassword" className="text-sm text-muted-foreground">Confirm New Password</label>
                                                    <input
                                                        id="confirmPassword"
                                                        type="password"
                                                        className="h-10 w-full px-2 border border-border rounded-lg"
                                                        placeholder="Confirm new password"
                                                        value={formPassword.confirmPassword}
                                                        name="confirmPassword"
                                                        onChange={handlePasswordValues}
                                                        autoComplete="new-password"
                                                    />
                                                </div>
                                            </div>

                                            <p className="text-muted-foreground text-[12px] mt-4">
                                                Use at least 8 characters. You&apos;ll keep your current session after updating.
                                            </p>
                                            <button
                                                type="submit"
                                                onClick={passwordUpdate}
                                                className="bg-primary cursor-pointer px-5 py-2.5 mt-5 flex font-medium rounded-lg text-primary-foreground text-center"
                                            >
                                                Update Password
                                            </button>
                                        </form>

                                    </div>

                                </div>
                            </div>
                </TabsContent>
                <TabsContent value="sub1" >
                    {loading && !customOrders?.length && !(Array.isArray(customOrderDetail) && customOrderDetail.length) ?
                        <div className="flex justify-center mt-50 items-center">
                            <RingLoader />
                        </div>
                        :
                        <div className="my-8 flex flex-col gap-8">
                            <section className="flex flex-col gap-4">
                                <div>
                                    <h1 className="font-heading text-2xl font-semibold tracking-tight text-foreground">
                                        Reference image orders
                                        <span className="ml-2 text-muted-foreground">({customOrders?.length || 0})</span>
                                    </h1>
                                    <p className="mt-1 text-sm text-muted-foreground">
                                        Customer contact, quantity, specifications, and the uploaded design image.
                                    </p>
                                </div>

                                {Array.isArray(customOrders) && customOrders.length ? (
                                    customOrders.map((data) => (
                                        <ReferenceOrderCard
                                            key={data.id}
                                            order={data}
                                            statuses={optionData}
                                            status={orderStatus[`ref-${data.id}`] || data.status || "pending review"}
                                            onStatusChange={(nextStatus) => persistStatus("ref", data.id, nextStatus)}
                                        />
                                    ))
                                ) : (
                                    <p className="rounded-2xl border border-border bg-card p-6 text-sm text-muted-foreground">
                                        No reference image orders yet.
                                    </p>
                                )}
                            </section>

                            <section className="flex flex-col gap-4">
                                <div>
                                    <h1 className="font-heading text-2xl font-semibold tracking-tight text-foreground">
                                        Custom ribbon orders
                                        <span className="ml-2 text-muted-foreground">
                                            ({Array.isArray(customOrderDetail) ? customOrderDetail.length : 0})
                                        </span>
                                    </h1>
                                    <p className="mt-1 text-sm text-muted-foreground">
                                        Buyer details, delivery notes, ribbon specs, and the saved SVG design.
                                    </p>
                                </div>

                                {Array.isArray(customOrderDetail) && customOrderDetail.length ? (
                                    customOrderDetail.map((data) => (
                                        <CustomRibbonOrderCard
                                            key={data.id}
                                            order={data}
                                            statuses={optionData}
                                            status={orderStatus[`form-${data.id}`] || data.status || "pending review"}
                                            onStatusChange={(nextStatus) => persistStatus("form", data.id, nextStatus)}
                                        />
                                    ))
                                ) : (
                                    <p className="rounded-2xl border border-border bg-card p-6 text-sm text-muted-foreground">
                                        No custom ribbon orders yet.
                                    </p>
                                )}
                            </section>
                        </div>
                    }
                </TabsContent>
            </Tabs>

        </div >
    )
}
