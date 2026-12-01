import React from 'react'
import { CartItemType } from '../../type'
import { useCartStore } from '@/store/cart.store'
import { FlatList, Image, Text, TouchableOpacity, View } from 'react-native';
import { images } from '../../constants';

const CartItem = ({item}:{item:CartItemType}) => {
    const {increaseQty, decreaseQty, removeItem} = useCartStore();
  return (
        <View className='flex flex-row justify-between items-center mb-4 bg-white rounded-xl p-3 shadow-md shadow-dark-100/10'>
                <View className='flex flex-1 flex-row items-center gap-x-3 min-w-0'>
                    <View className="size-24 bg-primary/10 rounded-lg flex items-center justify-center">
                        <Image
                            source={{uri: item.image_url}}
                            className='size-4/5 rounded-lg'
                            resizeMode='cover'
                        />
                    </View>

 <View className='flex-1 min-w-0'>
                    <Text className="text-lg font-quicksand-bold text-dark-100" numberOfLines={1}>{item.name}</Text>
                    <Text className='text-base text-primary mt-1'>${item.price}</Text>

                    <View className='flex flex-row items-center gap-x-4 mt-2'>
                        <TouchableOpacity
                            onPress={() => decreaseQty(item.id,item.customization!)}
                            className='flex flex-row items-center justify-center size-5 bg-primary/10 rounded-md'
                        >
                            <Image 
                                source={images.minus}
                                className='size-1/2'
                                resizeMode='contain'
                                tintColor={"#FF9C01"}
                            />

                        </TouchableOpacity>
                        <Text className='text-lg font-quicksand-bold text-dark-100'>{item.quantity}</Text>

                        <TouchableOpacity onPress={() => increaseQty(item.id,item.customization!)}
                        className='flex flex-row items-center justify-center size-5 bg-primary/10 rounded-md'
                        >
                            <Image 
                                source={images.plus}
                                className='size-1/2'
                                resizeMode='contain'
                                tintColor={"#FF9C01"}
                            />
                        </TouchableOpacity>
                    </View>
                    <Text className='text-sm text-dark-100 font-quicksand-bold mt-3'>Toppings : </Text>
                    
                    <FlatList
                        data={item.customization}
                        renderItem={({item}) => (

                            <View className="bg-primary rounded-md py-1 px-4 mt-2">
                                <Text className="text-white text-sm font-quicksand-bold">
                                    {item.name}
                                </Text>
                            </View>
                            )
                        }
                        keyExtractor={(item) => item.id}
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        style={{ flexGrow: 0, flexShrink: 1 }}
                        contentContainerClassName="gap-2 "
                        
                    />
                </View>
            </View>

            <TouchableOpacity onPress={() => removeItem(item.id, item.customization!)}
                className='ml-2 flex items-center justify-center'
                >
                    <Image source={images.trash} className='size-5' resizeMode='contain' />
            </TouchableOpacity>
            
        </View>
  )
}

export default CartItem
