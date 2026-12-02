import {useState} from 'react'
import CustomHeader from '@/components/CustomHeader'
import useAuthStore from '@/store/auth.store';
import { Alert, View, Text, ScrollView, Image, TouchableOpacity } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { images } from '../../../constants';


const Profile = () => {
  const {user, logout} = useAuthStore();
  const [edit, setEdit] = useState(false);

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('Failed to revoke the server session', error);
      Alert.alert(
        'Logout issue',
        'You have been logged out on this device, but the server session could not be revoked.',
      );
    }
  };
  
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

        <View className="flex justify-between mt-6">
          <View className="border rounded-full border-primary mt-2">
            <Text className='text-lg font-quicksand-bold text-primary text-center py-2'>Edit Profile</Text>
          </View>
          <TouchableOpacity onPress={handleLogout} className="flex flex-row items-center justify-center gap-5 border rounded-full border-error mt-4">
            <Image source={images.logout} className="size-8" />
            <Text className='text-lg font-quicksand-bold text-error text-center py-2'>Logout</Text>
          </TouchableOpacity>
        </View>
      </View>
      </ScrollView>
  </SafeAreaView>
  )
}


export default Profile