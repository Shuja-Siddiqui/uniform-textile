import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { Trash } from "lucide-react"
export function AlertDialogDemo({ variant, deleteProduct, idProduct, Ondelete, id, deleteParent, idCategory }) {
    return (

        <div>
            {variant === "deleteSub" ?
                <AlertDialog >
                    <AlertDialogTrigger className="cursor-pointer hover:bg-red-400" render={<Button variant="outline" >    <Trash className="w-4 cursor-pointer" /></Button>} />
                    <AlertDialogContent className="w-80 py-4 flex flex-col justify-center items-center">
                        <AlertDialogHeader>
                            <AlertDialogTitle className="font-bold ">Are you absolutely sure?</AlertDialogTitle>
                            <AlertDialogDescription className="text-red-600 ">
                                Do you want to delete the sub category item!!
                            </AlertDialogDescription>
                        </AlertDialogHeader>

                        <AlertDialogFooter className="w-full bg-muted">
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={() => Ondelete(id)}>Delete</AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog> : variant === "deleteProduct" ?
                    <AlertDialog >
                        <AlertDialogTrigger className="cursor-pointer hover:bg-red-400" render={<Button variant="outline" >    <Trash className="w-4 cursor-pointer" /></Button>} />
                        <AlertDialogContent className="w-80 py-4 flex flex-col justify-center items-center">
                            <AlertDialogHeader>
                                <AlertDialogTitle className="font-bold ">Are you absolutely sure?</AlertDialogTitle>
                                <AlertDialogDescription className="text-red-600 ">
                                    Do you want to delete the Product. !!
                                </AlertDialogDescription>
                            </AlertDialogHeader>

                            <AlertDialogFooter className="w-full bg-muted">
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction onClick={() => deleteProduct(idProduct)}>Delete</AlertDialogAction>
                            </AlertDialogFooter>
                        </AlertDialogContent>
                    </AlertDialog> : variant === "deleteCategory" ?
                        <AlertDialog >
                            <AlertDialogTrigger className="cursor-pointer hover:bg-red-400" render={<Button variant="outline" >    <Trash className="w-4 cursor-pointer" /></Button>} />
                            <AlertDialogContent className="w-80 py-4 flex flex-col justify-center items-center">
                                <AlertDialogHeader>
                                    <AlertDialogTitle className="font-bold ">Are you absolutely sure?</AlertDialogTitle>
                                    <AlertDialogDescription className="text-red-600 ">
                                        Do you want to delete the Category items!!
                                    </AlertDialogDescription>
                                </AlertDialogHeader>

                                <AlertDialogFooter className="w-full bg-muted">
                                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                                    <AlertDialogAction onClick={() => deleteParent(idCategory)}>Delete</AlertDialogAction>
                                </AlertDialogFooter>
                            </AlertDialogContent>
                        </AlertDialog> : ""
            }

        </div>

    )


}
