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
                    className="size-8"
                />
            </TouchableOpacity>
                {title && 
                    <Text className='text-lg font-quicksand-semibold text-dark-100'>{title}</Text>
                }

                <TouchableOpacity onPress={() => router.push('/(tabs)/search')}>
                <Image  source={images.search} className='size-8' resizeMode='contain'/>
                </TouchableOpacity>
        </View>
    )
}

export default CustomHeader