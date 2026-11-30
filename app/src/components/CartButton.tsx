import { View, Text, TouchableOpacity, Image } from 'react-native'
import { images } from '../../constants'
import { useStore } from 'zustand'
import { useCartStore } from '@/store/cart.store';

const CartButton = () => {
    const { getTotalItems } = useCartStore();
    const totalItems = getTotalItems();
    
  return (
    <TouchableOpacity className='bg-red-600 flex items-center justify-center size-10 rounded-full'>
        <Image source={images.bag} className='size-5' resizeMode='contain' />
        {totalItems > 0 && (
            <View className='absolute -top-2 -right-1 flex items-center justify-center size-5 bg-primary rounded-full'>
                <Text className='text-xs font-quicksand-bold text-white'>{totalItems}</Text>
            </View>
        )}
    </TouchableOpacity>
  )
}

export default CartButton