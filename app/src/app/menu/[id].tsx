import {useState} from "react";
import api from "@/services/api";
import { useQuery } from "@tanstack/react-query";
import { useLocalSearchParams, useRouter } from "expo-router"
import { FlatList, Image, ScrollView, Text, TouchableOpacity, View } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context";
import { images } from "../../../constants";
import { useCartStore } from "@/store/cart.store";
import { CartCustomization, CartItemType } from "../../../type";


const getRating = (rating?: number) => {
    if (rating === undefined || !Number.isFinite(rating)) return null;

    const starCount = Math.round(Math.min(5, Math.max(0, rating)));

    return Array.from({ length: starCount }, (_, index) => (
        <Image
            key={index}
            source={images.star}
            className="size-3"
            resizeMode="contain"
        />
    ));
}

const Menu = () => {
    const {id} = useLocalSearchParams<{ id: string }>();
    const router = useRouter();
    const[selectedCustomizations, setSelectedCustomizations] = useState<CartItemType['customization']>([]);

    const {items,addItem, increaseQty, decreaseQty, addCustomization} = useCartStore()
    const totalItems = useCartStore((state) => state.getTotalItems());
    const  totalPrice = useCartStore((state) => state.getTotalPrice());

    const getMenu = async () => {
        const res = await api.get(`menu/${id}`)
        return res.data
    }

    const {data, isPending} = useQuery({
        queryKey: ['menu', id],
        queryFn: getMenu,
        enabled: Boolean(id),
    })

    const addCustomizationFunc = (id: string, item: CartCustomization) => {
        const isSelected = selectedCustomizations?.some(cust => cust.id === item.id);
        if(isSelected) {
            setSelectedCustomizations(prev => prev?.filter(cust => cust.id !== item.id));
        } else {
            setSelectedCustomizations(prev => [...(prev ?? []), item]);
        }
        addCustomization(id, item);
   
    }

    const addItemFunc =({
        id,
        name,
        price,
        image_url
    }: CartItemType) => {
        addItem({
            id,
            name,price,
            image_url,
            customization: selectedCustomizations || [],
        });
    };
    
  return (
    <SafeAreaView >
        <ScrollView 
            showsVerticalScrollIndicator={false}
            contentContainerClassName="pb-26 p-5"
        >
        <View className="flex flex-row justify-between items-center">
            <TouchableOpacity onPress={() => router.back()}>
                <Image source={images.arrowBack} className="size-7" />
            </TouchableOpacity>
            
            <TouchableOpacity onPress={() => router.push('/search')}>
                <Image source={images.search} className="size-7" 
                    resizeMode="contain"
                />
            </TouchableOpacity>

        </View>

        <View className="mt-6">
            {data?.image_url ? (
                <Image
                    source={{ uri: data.image_url }}
                    className="h-64 w-full rounded-3xl bg-gray-100"
                    resizeMode="cover"
                    onError={({ nativeEvent }) => {
                        console.error('Menu image failed to load', {
                            uri: data.image_url,
                            error: nativeEvent.error,
                        });
                    }}
                />
            ) : null}
            <View className="mt-6 flex flex-col gap-5">
                <View className="flex flex-col gap-2">
                    <Text className="text-xl font-quicksand-bold text-dark-100">{data?.name}</Text>
                    <Text className="text-lg font-quicksand-medium text-gray-200">{data?.category?.name}</Text>
                </View>

                <View className="flex flex-row items-center  gap-2">
                   <View className="flex flex-row">{getRating(data?.rating)}</View>
                    <Text className="text-lg font-quicksand-bold text-gray-100">{data?.rating}</Text>
                </View>

                <Text className="text-3xl font-quicksand-bold text-dark-100">
                    ${Number(data?.price ?? 0).toFixed(2)}
                </Text>

                <View className="flex flex-row items-center gap-10">
                    <View>
                        <Text className="text-lg font-quicksand-medium text-gray-200">Calories</Text>
                        <Text className="text-xl font-quicksand-bold text-dark-100">{data?.calories} Cal</Text>
                    </View>
                    <View>
                        <Text className="text-lg font-quicksand-medium text-gray-200">Protein</Text>
                        <Text className="text-xl font-quicksand-bold text-dark-100">{data?.protein}g</Text>
                    </View>
                </View>
                <View>
                    <Text className="text-lg font-quicksand-medium text-gray-200">
                        Bun Type
                    </Text>
                    <Text className="text-lg font-quicksand-medium text-dark-100">
                        
                    </Text>
                </View>

                <View className="bg-[#FE8C000D] flex flex-row items-center justify-center gap-5 p-5  w-full rounded-lg">
                    <View className="flex flex-row items-center justify-center">
                        <Image source={images.dollar} className="size-8" resizeMode="contain" />
                        <Text className="text-lg font-quicksand-bold text-dark-100" >Free Delivery</Text>
                    </View>
                    <View className="flex flex-row items-center justify-center gap-2">
                        <Image source={images.clock} className="size-5" resizeMode="contain" />
                        <Text className="text-lg font-quicksand-bold text-dark-100" >20 -30 mins</Text>
                    </View>
                    <View className="flex flex-row items-center justify-center gap-2">
                        <Image source={images.star} className="size-5" resizeMode="contain" />
                        <Text className="text-lg font-quicksand-bold text-dark-100" >{data?.rating}</Text>
                    </View>
                </View>

                <Text className="mt-5 text-lg font-quicksand-medium text-gray-100">
                    {data?.category?.description}
                </Text>


                <View className="mt-6">
                    <View className="flex flex-row justify-center items-center">
                        <FlatList
                            data={data?.customization}
                            renderItem={({item}) => ( 
                                <TouchableOpacity onPress={() => addCustomizationFunc(data?.id, item)} className="mt-5 flex flex-row gap-4 items-center justify-between bg-[#3C2F2F] rounded-2xl p-5">
                                    <Text className="text-white text-lg font-quicksand-bold">
                                        {item.name}
                                    </Text>
                                    {items.some(cartItem => cartItem.id === data?.id && cartItem.customization?.some(cust => cust.id === item.id)) ? (
                                        <Image source={images.minus} className="size-4" resizeMode="contain" />
                                    ) : (
                                        <Image source={images.plus} className="size-4" resizeMode="contain" />
                                    )}
                                </TouchableOpacity>
                                )
                            }
                            showsHorizontalScrollIndicator={false}
                            horizontal
                            keyExtractor={(item) => item.id}
                            contentContainerClassName="gap-5"
                    />
                    </View>

            
                <View className="mt-10 flex flex-row items-center justify-center gap-10 bg-white shadow-md/10 rounded-3xl py-5 px-10">
                        <View className="flex flex-row items-center gap-3 ">
                            <TouchableOpacity onPress={() => decreaseQty(data?.id,selectedCustomizations??[])}>
                                <Image  source={images.minus} className="size-6"
                                    resizeMode='contain'
                                    tintColor={"#FF9C01"}
                            
                                />
                            </TouchableOpacity>
                            <Text className="text-2xl text-dark-100 font-quicksand-bold">
                                {totalItems}
                            </Text>
                            <TouchableOpacity onPress={() => increaseQty(data?.id,selectedCustomizations??[])}>
                                <Image  source={images.plus} className="size-6"
                                    resizeMode='contain'
                                    tintColor={"#FF9C01"}
                                />
                            </TouchableOpacity>
                            </View>
                            {items.some(cartItem => cartItem.id === data?.id ) ? (
                                <TouchableOpacity onPress={() => router.push('/cart')} className="flex flex-row items-center bg-primary rounded-full p-5">
                                <Text className="text-lg font-quicksand-bold text-white ml-2">
                                    Go to Cart -
                                    ${Number(totalPrice).toFixed(2)}
                                </Text>
                            </TouchableOpacity>
                            ) : (
                            <TouchableOpacity onPress={() => addItemFunc(data)} className="flex flex-row items-center bg-primary rounded-full p-5">
                                <Image source={images.bag} className="size-5" resizeMode="contain" />
                                <Text className="text-lg font-quicksand-bold text-white ml-2">
                                    Add to Cart -
                                    ${Number(totalPrice).toFixed(2)}
                                </Text>
                            </TouchableOpacity>
                            )}
                            </View>

                            
                    </View>
                </View>
        
        </View>
            
        
        </ScrollView>
    </SafeAreaView>
  )
}

export default Menu