import CustomHeader from '@/components/CustomHeader';
import { useCartStore } from '@/store/cart.store'
import { View, Text, FlatList } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { PaymentInfoStripeProps } from '../../../type';
import cn from 'clsx'
import CustomButton from '@/components/CustomButton';
import CartItem from '@/components/CartItem';

const PaymentInfoStripe = ({label, value, labelStyle, valueStyle}: PaymentInfoStripeProps) => (
  <View className='flex justify-between items-center flex-row my-1'>
    <Text className={cn('text-base font-quicksand-medium text-gray-200', labelStyle)}>
      {label}
    </Text>

    <Text className={cn('text-base font-quicksand-bold text-gray-100', valueStyle)}>
      {value}
    </Text>
  </View>
)

const Cart = () => {
  const {items, } = useCartStore();

  const totalItems = useCartStore((state) => state.getTotalItems());
  const totalPrice = useCartStore((state) => state.getTotalPrice());

  return (
    <SafeAreaView className='bg-white h-full'>
      <FlatList 
        data={items}
        renderItem={({item}) => <CartItem item={item} />}
        keyExtractor={(item) => item.id}
        contentContainerClassName='pb-26 px-5 pt-5'
        ListHeaderComponent={() => <CustomHeader title='Your Cart' />}
        ListEmptyComponent={() => <Text> Empty Cart</Text>}
        ListFooterComponent={() => totalItems > 0 && 
          <View className='gap-5'>
              <View className='mt-6 border border-yellow-500 p-5 rounded-2xl'>
                <Text className='text-xl font-quicksand-bold'>
                  Payment Summary 
                </Text>

                <PaymentInfoStripe
                  label={`Total items (${totalItems})`}
                  value={`$${totalPrice.toFixed(2)}`}
                />

                <PaymentInfoStripe
                  label="Delivery fee"
                  value={`$5.00`}
                />

                <PaymentInfoStripe
                  label={`Discount`}
                  value={`- $0.50`}
                  valueStyle='!text-success'
                />

                <View className='border-t border-gray-300 my-2' />

                <PaymentInfoStripe
                  label={`Total`}
                  value={`$${(totalPrice + 5 - 0.5).toFixed(2)}`}
                  labelStyle='text-lg font-quicksand-bold !important !text-dark-100'
                  valueStyle='text-lg font-quicksand-bold !text-gray-100 !text-right'
                />
              </View>

              <CustomButton title='Order Now' />
          </View>
        }
        />
    </SafeAreaView>
  )
}

export default Cart