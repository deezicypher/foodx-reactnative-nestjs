import { CustomHeaderProps } from '../../type'
import { useRouter } from 'expo-router'
import { Image, Text, TouchableOpacity, View } from 'react-native';
import { images } from '../../constants';

const CustomHeader = ({title}:CustomHeaderProps) => {
    const router = useRouter();

    return (
        <View className="flex flex-row w-full justify-between items-center mb-10">
            <TouchableOpacity onPress={() => router.back()}>
                <Image 
                    source={images.arrowBack}
                    className="size-5"
                />
            </TouchableOpacity>
                {title && 
                    <Text className='base-semibold text-dark-100'>{title}</Text>
                }

                <Image source={images.search} className='size-5' resizeMode='contain'/>
        
        </View>
    )
}

export default CustomHeader