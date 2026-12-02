import {useEffect, useState} from 'react'
import CustomHeader from '@/components/CustomHeader'
import useAuthStore from '@/store/auth.store';
import { View, Text, ScrollView, Image, TouchableOpacity, TextInput } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { images } from '../../../constants';
import AppErrorDialog from '@/components/ErrorDialog';
import { UpdateProfileForm, updateProfileSchema } from '@/schema/auth.schema';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import api from '@/services/api';


const Profile = () => {
  const {user, logout, setUser} = useAuthStore();
  const [edit, setEdit] = useState(false);
  const [pendingEmail, setPendingEmail] = useState<string | null>(null);
  const [verificationCode, setVerificationCode] = useState('');
  const [isVerifyingEmail, setIsVerifyingEmail] = useState(false);
  const [error, setError] = useState({
      title: "Profile Error",
      visible: false,
      message: ""
  });

  const {control, handleSubmit, reset, formState: {errors, isSubmitting}} = useForm<UpdateProfileForm>({
    resolver: zodResolver(updateProfileSchema),
    defaultValues: {
      name: user?.name ?? '',
      email: user?.email ?? '',
      phone: user?.phone ?? '',
      address1: user?.address1 ?? '',
      address2: user?.address2 ?? ''
    }
  });

  useEffect(() => {
    reset({
      name: user?.name ?? '',
      email: user?.email ?? '',
      phone: user?.phone ?? '',
      address1: user?.address1 ?? '',
      address2: user?.address2 ?? '',
    });
  }, [user, reset]);

  const showError = (title: string, message: string) => {
    setError({title, message, visible: true});
  };

  const saveProfile = async (values: UpdateProfileForm) => {
    try {
      const {data: updatedUser} = await api.patch('auth/profile', {
        name: values.name,
        phone: values.phone ?? '',
        address1: values.address1 ?? '',
        address2: values.address2 ?? '',
      });
      setUser(updatedUser);

      const normalizedEmail = values.email.trim().toLowerCase();
      if (normalizedEmail !== user?.email.trim().toLowerCase()) {
        await api.post('auth/profile/email-change', {email: normalizedEmail});
        setPendingEmail(normalizedEmail);
        setVerificationCode('');
      } else {
        setPendingEmail(null);
      }

      setEdit(false);
    } catch (saveError) {
      console.error('Failed to save profile', saveError);
      showError(
        'Profile Update Error',
        'Your profile could not be saved. Please check your connection and try again.',
      );
    }
  };

  const verifyEmailChange = async () => {
    setIsVerifyingEmail(true);
    try {
      const {data: updatedUser} = await api.post(
        'auth/profile/email-change/verify',
        {code: verificationCode},
      );
      setUser(updatedUser);
      setPendingEmail(null);
      setVerificationCode('');
    } catch (verificationError) {
      console.error('Failed to verify profile email', verificationError);
      showError(
        'Email Verification Error',
        'That code could not be verified. Check it and try again.',
      );
    } finally {
      setIsVerifyingEmail(false);
    }
  };


  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('Failed to revoke the server session', error);
      showError(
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
          <View className="absolute bottom-2 -right-1 p-2 bg-primary rounded-full flex items-center justify-center">
          <Image source={images.pencil} className=" size-6" />
          </View>
        </View>
        <View className="flex flex-row justify-start items-center mt-6">
          <View className="size-20 bg-primary/10 rounded-full flex items-center justify-center mr-4">
          <Image source={images.user} className="size-10 rounded-full" />
          </View>
          <View className='flex flex-col gap-y-2 flex-1'>
            <Text className='text-lg font-quicksand-bold text-gray-200'>Full Name</Text>
            {edit ?
              <Controller
              name="name"
              control={control}
              render={({field}) => (
                <TextInput
                  value={field.value}
                  onChangeText={field.onChange}
                  onBlur={field.onBlur}
                  className='text-xl font-quicksand-bold text-dark-100 rounded-xl border border-primary px-4 py-2 w-full'
                  placeholder='Enter your full name'
                />
              )}
            />
            :
              <Text className='text-xl font-quicksand-bold text-dark-100'>{user?.name}</Text>
            }
            {errors.name && <Text className="text-sm text-error">{errors.name.message}</Text>}
          </View>
          
        </View>

        <View className="flex flex-row justify-start items-center mt-2">
          <View className="size-20 bg-primary/10 rounded-full flex items-center justify-center mr-4">
          <Image source={images.envelope} className="size-10 rounded-full" />
          </View>
          <View className='flex flex-col gap-y-2 flex-1'>
            <Text className='text-lg font-quicksand-bold text-gray-200'>Email</Text>
            {edit ?
              <Controller
                name="email"
                control={control}
                render={({field}) => (
                  <TextInput
                    value={field.value}
                    onChangeText={field.onChange}
                    onBlur={field.onBlur}
                    autoCapitalize="none"
                    keyboardType="email-address"
                    className='text-xl font-quicksand-bold text-dark-100 rounded-xl border border-primary px-4 py-2 w-full'
                    placeholder='Enter your email'
                  />
                )}
              />
              :
              <Text className='text-xl font-quicksand-bold text-dark-100'>{user?.email}</Text>
            }
            {errors.email && <Text className="text-sm text-error">{errors.email.message}</Text>}
            {pendingEmail && !edit &&
              <View className="mt-2 gap-y-2">
                <Text className="text-sm text-gray-200">
                  Enter the verification code sent to {pendingEmail}
                </Text>
                <TextInput
                  value={verificationCode}
                  onChangeText={(value) => setVerificationCode(value.replace(/\D/g, '').slice(0, 6))}
                  keyboardType="number-pad"
                  maxLength={6}
                  className="rounded-xl border border-primary px-4 py-2 text-dark-100"
                  placeholder="6-digit code"
                />
                <TouchableOpacity
                  onPress={() => { void verifyEmailChange(); }}
                  disabled={verificationCode.length !== 6 || isVerifyingEmail}
                  className="items-center rounded-full bg-primary py-2 disabled:opacity-50"
                >
                  <Text className="font-quicksand-bold text-white">
                    {isVerifyingEmail ? 'Verifying...' : 'Verify Email'}
                  </Text>
                </TouchableOpacity>
              </View>
            }
          </View>
          
        </View>

        <View className="flex flex-row justify-start items-center mt-2">
          <View className="size-20 bg-primary/10 rounded-full flex items-center justify-center mr-4">
          <Image source={images.phone} className="size-10 rounded-full" />
          </View>
          <View className='flex flex-col gap-y-2 flex-1'>
            <Text className='text-lg font-quicksand-bold text-gray-200'>Phone</Text>
            {edit ?
              <Controller
                name="phone"
                control={control}
                render={({field}) => (
                  <TextInput
                    value={field.value}
                    onChangeText={field.onChange}
                    onBlur={field.onBlur}
                    keyboardType="phone-pad"
                    className='text-xl font-quicksand-bold text-dark-100 rounded-xl border border-primary px-4 py-2 w-full'
                    placeholder='Enter your phone number'
                  />
                )}
              />
              :
              <Text className='text-xl font-quicksand-bold text-dark-100'>{user?.phone || 'Not provided'}</Text>
            }
          </View>
          
        </View>

        <View className="flex flex-row justify-start items-center mt-2">
          <View className="size-20 bg-primary/10 rounded-full flex items-center justify-center mr-4">
          <Image source={images.home} className="size-10 rounded-full" />
          </View>
          <View className='flex flex-col gap-y-2 flex-1'>
            <Text className='text-lg font-quicksand-bold text-gray-200'>Address</Text>
            {edit ?
              <Controller
                name="address1"
                control={control}
                render={({field}) => (
                  <TextInput
                    value={field.value}
                    onChangeText={field.onChange}
                    onBlur={field.onBlur}
                    className='text-xl font-quicksand-bold text-dark-100 rounded-xl border border-primary px-4 py-2 w-full'
                    placeholder='Enter your address'
                  />
                )}
              />
              :
              <Text className='text-xl font-quicksand-bold text-dark-100'>{user?.address1 || 'Not provided'}</Text>
            }
          </View>
        </View>

        <View className="flex flex-row justify-start items-center mt-2">
          <View className="size-20 bg-primary/10 rounded-full flex items-center justify-center mr-4">
          <Image source={images.home} className="size-10 rounded-full" />
          </View>
          <View className='flex flex-col gap-y-2 flex-1'>
            <Text className='text-lg font-quicksand-bold text-gray-200'>Address 2</Text>
            {edit ?
              <Controller
                name="address2"
                control={control}
                render={({field}) => (
                  <TextInput
                    value={field.value}
                    onChangeText={field.onChange}
                    onBlur={field.onBlur}
                    className='text-xl font-quicksand-bold text-dark-100 rounded-xl border border-primary px-4 py-2 w-full'
                    placeholder='Enter address line 2'
                  />
                )}
              />
              :
              <Text className='text-xl font-quicksand-bold text-dark-100'>{user?.address2 || 'Not provided'}</Text>
            }
          </View>
        </View>

        <View className="flex justify-between mt-6">
         
            {edit?
            <>
           <View className="border rounded-full border-primary mt-2">
            <TouchableOpacity
              onPress={() => { void handleSubmit(saveProfile)(); }}
              disabled={isSubmitting}
              className="flex flex-row items-center justify-center gap-5"
            >
              <Image source={images.check} className="size-4" />
              <Text className='text-lg font-quicksand-bold text-primary text-center py-2'>
                {isSubmitting ? 'Saving...' : 'Save Profile'}
              </Text>
              </TouchableOpacity>
              </View>

            <View className="border rounded-full border-primary mt-4">
            <TouchableOpacity
              onPress={() => setEdit(false)}
             
              className="flex flex-row items-center justify-center gap-5"
            >
              <Image source={images.arrowBack} className="size-4" />
              <Text className='text-lg font-quicksand-bold text-primary text-center py-2'>
                Cancel Edit
              </Text>
              </TouchableOpacity>
              </View>

              </>
              :
               <View className="border rounded-full border-primary mt-2">
              <TouchableOpacity
                onPress={() => {
                  reset({
                    name: user?.name ?? '',
                    email: user?.email ?? '',
                    phone: user?.phone ?? '',
                    address1: user?.address1 ?? '',
                    address2: user?.address2 ?? '',
                  });
                  setEdit(true);
                }}
                className="flex flex-row items-center justify-center gap-5"
              >
            <Text className='text-lg font-quicksand-bold text-primary text-center py-2'>Edit Profile</Text>
            </TouchableOpacity>
                   </View>
            }
   
          <TouchableOpacity onPress={handleLogout} className="flex flex-row items-center justify-center gap-5 border rounded-full border-error mt-6">
            <Image source={images.logout} className="size-8" />
            <Text className='text-lg font-quicksand-bold text-error text-center py-2'>Logout</Text>
          </TouchableOpacity>
        </View>
      </View>
      </ScrollView>
      <AppErrorDialog
        title={error.title}
        visible={error.visible}
        message={error.message}
        onClose={() => setError({ ...error, visible: false })}
      />
  </SafeAreaView>
  )
}


export default Profile