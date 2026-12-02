import { Text, View, FlatList, Pressable, Image, Modal } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context'
import { images, offers } from "../../../constants";
import cn from 'clsx'
import CartButton from "@/components/CartButton";
import useAuthStore from "@/store/auth.store";
import { useEffect, useState } from 'react';

type DeliveryAddress = { label: string; value: string };

function getDeliveryAddresses(
  address1?: string | null,
  address2?: string | null,
): DeliveryAddress[] {
  const firstAddress = address1?.trim();
  const secondAddress = address2?.trim();
  const addresses: DeliveryAddress[] = [];

  if (firstAddress) addresses.push({ label: 'Address 1', value: firstAddress });
  if (secondAddress && secondAddress !== firstAddress) {
    addresses.push({ label: 'Address 2', value: secondAddress });
  }

  return addresses;
}

export default function Index() {
  const {user} = useAuthStore();
  const insets = useSafeAreaInsets();
  const [selectedAddress, setSelectedAddress] = useState('');
  const [isAddressMenuOpen, setIsAddressMenuOpen] = useState(false);
  const addresses = getDeliveryAddresses(user?.address1, user?.address2);

  useEffect(() => {
    const savedAddresses = getDeliveryAddresses(user?.address1, user?.address2);
    setSelectedAddress((currentAddress) =>
      savedAddresses.some(({ value }) => value === currentAddress)
        ? currentAddress
        : savedAddresses[0]?.value ?? '',
    );
    setIsAddressMenuOpen(false);
  }, [user?.address1, user?.address2]);
  
  return (
    <SafeAreaView className="flex-1 bg-white">

      <FlatList 
        data={offers}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={() => (
          <View className="my-5 w-full flex-row items-center justify-between">
            <View className="z-10 flex-1 items-start justify-center">
              <Text className="text-xs font-quicksand-bold text-primary">DELIVER TO</Text>
              {addresses.length > 0 ? (
                <View className="mt-0.5 w-full">
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Delivery address: ${selectedAddress}`}
                    accessibilityState={{ expanded: isAddressMenuOpen }}
                    onPress={() => setIsAddressMenuOpen((isOpen) => !isOpen)}
                    className="flex-row items-center gap-x-1"
                  >
                    <Text
                      numberOfLines={1}
                      className="max-w-[220px] text-base font-quicksand-bold text-dark-100"
                    >
                      {selectedAddress}
                    </Text>
                    <Image
                      source={images.arrowDown}
                      className="size-3"
                      resizeMode="contain"
                      style={{
                        transform: [{ rotate: isAddressMenuOpen ? '180deg' : '0deg' }],
                      }}
                    />
                  </Pressable>

                </View>
              ) : (
                <Text className="mt-0.5 text-base font-quicksand-bold text-dark-100">
                  Add a delivery address in your profile
                </Text>
              )}
            </View>
            <CartButton />
          </View>
        )}
        renderItem={({item, index}) => {
          const isEven:boolean = index%2 === 0;

          return (
            <View> 
              <Pressable 
              className={cn(`w-full h-48 my-3 rounded-xl p-4 overflow-hidden shadow-lg flex items-center gap-5`, isEven? "flex-row-reverse": 'flex-row')}
              style={{backgroundColor:item.color}}
              android_ripple={{color:"#fffff22"}}
              >
                {({pressed}) => (
                    <>
                    <View className="h-full w-1/2 "> 
                    <Image source={item.image} className="size-full" resizeMode="contain" />
                    </View>
                    <View className="flex-1 flex-col h-full justify-center items-start gap-4">
                      <Text className="text-3xl font-quicksand-bold text-white leading-tight">
                        {item.title}
                      </Text>
                      <Image source={images.arrowRight} className="size-10"
                        tintColor="#fff"
                        resizeMode="contain"
                        />
                    </View>
                  </>
                )}
               
              </Pressable>
            </View>
          )
        }}
        contentContainerClassName="pb-32 px-5"
/>
      <Modal
        visible={isAddressMenuOpen}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => setIsAddressMenuOpen(false)}
      >
        <View className="flex-1">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close delivery address menu"
            onPress={() => setIsAddressMenuOpen(false)}
            className="absolute inset-0 bg-black/10"
          />
          <View
            className="absolute left-5 min-w-64 rounded-xl border border-border bg-white p-2 shadow-lg"
            style={{ top: insets.top + 52, elevation: 12 }}
          >
            {addresses.map((address) => (
              <Pressable
                key={address.label}
                accessibilityRole="button"
                accessibilityState={{ selected: selectedAddress === address.value }}
                onPress={() => {
                  setSelectedAddress(address.value);
                  setIsAddressMenuOpen(false);
                }}
                className="rounded-lg px-3 py-2"
              >
                <Text className="text-xs font-quicksand-semibold text-gray-200">
                  {address.label}
                </Text>
                <Text
                  numberOfLines={2}
                  className="text-sm font-quicksand-bold text-dark-100"
                >
                  {address.value}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
