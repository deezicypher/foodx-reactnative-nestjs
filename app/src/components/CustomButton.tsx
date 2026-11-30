import React from 'react'
import { CustomButtonProps } from '../../type'
import { ActivityIndicator, Text, TouchableOpacity, View } from 'react-native'
import cn from 'clsx'

const CustomButton = ({
    onPress,
    title,
    style,
    textStyle,
    leftIcon,
    isLoading = false
}: CustomButtonProps) => {
  return (
    <TouchableOpacity 
    className={cn('bg-primary p-3 rounded-full flex flex-row justify-center',style)}
    onPress={onPress}
    >
        {leftIcon}
        <View className='flex justify-center items-center flex-row'>
            {
                isLoading ? 
                <ActivityIndicator size="small" color="white" />
                :
                <Text className={cn('text-white-100 text-base font-quicksand-semibold', textStyle)}>
                    {title}
                </Text>
            }
        </View>
        
    </TouchableOpacity>
  )
}

export default CustomButton