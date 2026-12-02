import CustomHeader from '@/components/CustomHeader'
import useAuthStore from '@/store/auth.store';
import { View, Text, ScrollView, Image } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { images } from '../../../constants';


const Profile = () => {
  const {user} = useAuthStore();
  return (
    <SafeAreaView className='bg-white h-full pb-40'>
      <ScrollView 
      showsVerticalScrollIndicator={false}
      className="flex-1 bg-white p-5">
        <CustomHeader title='Profile' />

      <View className='flex flex-col  gap-y-5'>
        <View className="relative self-center w-40 h-40 ">
          <Image source={images.avatar} className="w-40 h-40 rounded-full" resizeMode='cover' />
          <View className="absolute bottom-2 right-[-1] p-2 bg-primary rounded-full flex items-center justify-center">
          <Image source={images.pencil} className=" size-10" />
          </View>
        </View>
        <View className="flex flex-row justify-start items-center mt-6">
          <View className="size-20 bg-primary/10 rounded-full flex items-center justify-center mr-4">
          <Image source={images.user} className="size-10 rounded-full" />
          </View>
          <View className='flex flex-col gap-y-2'>
            <Text className='text-lg font-quicksand-bold text-gray-200'>Full Name</Text>
            <Text className='text-xl font-quicksand-bold text-dark-100 '>{user?.name}</Text>
          </View>
          
        </View>

        <View className="flex flex-row justify-start items-center mt-2">
          <View className="size-20 bg-primary/10 rounded-full flex items-center justify-center mr-4">
          <Image source={images.envelope} className="size-10 rounded-full" />
          </View>
          <View className='flex flex-col gap-y-2'>
            <Text className='text-lg font-quicksand-bold text-gray-200'>Email</Text>
            <Text className='text-xl font-quicksand-bold text-dark-100 '>{user?.email}</Text>
          </View>
          
        </View>

        <View className="flex flex-row justify-start items-center mt-2">
          <View className="size-20 bg-primary/10 rounded-full flex items-center justify-center mr-4">
          <Image source={images.phone} className="size-10 rounded-full" />
          </View>
          <View className='flex flex-col gap-y-2'>
            <Text className='text-lg font-quicksand-bold text-gray-200'>Phone</Text>
            <Text className='text-xl font-quicksand-bold text-dark-100 '>{user?.phone ??'Not provided'}</Text>
          </View>
          
        </View>

        <View className="flex flex-row justify-start items-center mt-2">
          <View className="size-20 bg-primary/10 rounded-full flex items-center justify-center mr-4">
          <Image source={images.home} className="size-10 rounded-full" />
          </View>
          <View className='flex flex-col gap-y-2'>
            <Text className='text-lg font-quicksand-bold text-gray-200'>Address</Text>
            <Text className='text-xl font-quicksand-bold text-dark-100 '>{user?.address1 ?? 'Not provided'}</Text>
          </View>
        </View>

        <View className="flex flex-row justify-start items-center mt-2">
          <View className="size-20 bg-primary/10 rounded-full flex items-center justify-center mr-4">
          <Image source={images.home} className="size-10 rounded-full" />
          </View>
          <View className='flex flex-col gap-y-2'>
            <Text className='text-lg font-quicksand-bold text-gray-200'>Address 2</Text>
            <Text className='text-xl font-quicksand-bold text-dark-100 '>{user?.address2 ?? 'Not provided'}</Text>
          </View>
        </View>
      </View>
      </ScrollView>
  </SafeAreaView>
  )
}


export default Profile