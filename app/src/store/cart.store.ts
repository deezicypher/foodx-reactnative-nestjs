import {create} from 'zustand';
import { CartCustomization, CartItemType, CartStore } from '../../type';

function areCustomizationsEqual(
     a: CartCustomization[] = [],
     b: CartCustomization[] = [],
):boolean {
   if(a.length !== b.length) return false;

   const aSorted:CartCustomization[] = [...a].sort((x,y) =>x.id.localeCompare(y.id));
   const bSorted:CartCustomization[] = [...b].sort((x,y) => x.id.localeCompare(y.id));

   return aSorted.every((item,idx) => item.id === bSorted[idx].id)
}

export const useCartStore = create<CartStore>((set,get) => ({
    items:[],
    addItem: (item: Omit<CartItemType, "quantity">) => {
        
        const normalizedItem = { ...item, price: Number(item.price) };
        const customizations = (item.customization ?? []).map(customization => ({
            ...customization,
            price: Number(customization.price),
        }));

        const existing = get().items.find(i => i.id === normalizedItem.id && 
           areCustomizationsEqual(i.customization ?? [],customizations)
        ) 

        if(existing){
            set({
                items: get().items.map(i => i.id === normalizedItem.id && 
                    areCustomizationsEqual(i.customization ?? [],customizations) ? 
                    {...i, quantity : i.quantity + 1} : i
                )
            })
        }else{
            set({
                items: [...get().items, {...normalizedItem, quantity: 1, customization: customizations}]
            })
        }  

        
    },

    removeItem: (id, customization =[]) => {
        set({
            items: get().items.filter(i => !(i.id === id && areCustomizationsEqual(i.customization ?? [], customization)))
        })
    },

    increaseQty: (id, customization = []) => {
        set(
            {
                items: get().items.map(i => i.id === id 
                    &&
                    areCustomizationsEqual(i.customization ?? [], customization) ?
                    {...i, quantity: i.quantity + 1}
                    : i
                )
            }
        )
    },

    decreaseQty: (id, customization = []) => {
        set({
            items: get().items.map(i => i.id === id && 
                areCustomizationsEqual(i.customization??[],customization) ?
                {...i,quantity:i.quantity - 1}
                : i 
            ).filter(i => i.quantity > 0)
        })
    },
    addCustomization: (id:string, customization:CartCustomization) => {
        const normalizedCustomization = {
            ...customization,
            price: Number(customization.price),
        };
        const existingItem = get().items.some(cartItem => cartItem.id === id && cartItem.customization?.some(cust => cust.id === customization.id))
        
        if(existingItem) {
            set({
                items: get().items.map(i => i.id === id ?
                    {...i, customization: i.customization?.filter(cust => cust.id !== customization.id)} :
                    i
                )
            })  

        } else {
        set({
            items: get().items.map(i => i.id === id ?
                {...i, customization: [...(i.customization ?? []), normalizedCustomization]} :
                i)
        })
         
    }
    },



    clearCart: () => set({items: []}),

    getTotalItems: () => get().items.reduce((total, item) => total + item.quantity, 0),

    getTotalPrice: () => 
        get().items.reduce((total,item) => {
            const base = Number(item.price);
            const customPrice = item.customization?.reduce(
                (s: number,c: CartCustomization) => 
                    s + Number(c.price)
                , 0
            ) ?? 0;

            return total + item.quantity * (base + customPrice)
        }, 0)

}))