import { router, useLocalSearchParams } from 'expo-router'
import { View, Text, TextInput, TouchableOpacity, Image } from 'react-native'
import { images } from '../../constants'
import {useDebouncedCallback} from 'use-debounce'
import { useState } from 'react'

const SearchBar = () => {
  const params = useLocalSearchParams<{query?:string}>();
  const [query, setQuery] = useState(params.query)

  const debounceSearch = useDebouncedCallback(
    (text) => router.setParams({query:text}),
    500
  )

  const handleSearch = (text:string) => {
    setQuery(text)
    debounceSearch(text)
  }

  return (
    <View 
    className='relative flex-row items-center justify-center w-full bg-white shadow-md
    shadow-black/10 rounded-3xl font-quicksand-medium text-dark-100 gap-5
    '>
      <TextInput
        className='flex-1 p-5'
        placeholder='Search for your next meal'
        value={query}
        onChangeText={handleSearch}
        placeholderTextColor="#A0A0A0"
      />

      <TouchableOpacity  className="pr-1" onPress={() => console.log('Search pressed')}>
        <Image source={images.search}
          className='h-6 w-6'
          resizeMode='contain'
          tintColor="#5D5F6D"
        />

      </TouchableOpacity>
    </View>
  )
}

export default SearchBar