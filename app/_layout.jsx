/*
 * App layout: tab-based navigation
 * Two tabs: To Do List & Profile
 */
import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { useFonts, NotoSansSC_400Regular } from '@expo-google-fonts/noto-sans-sc';

export default function Layout() {
    const [fontsLoaded] = useFonts({
        NotoSansSC_400Regular,
    });

    if (!fontsLoaded) return null;

    return (
        <Tabs screenOptions={{
            tabBarActiveTintColor: '#FFC0CB'
        }}>
            <Tabs.Screen name="index" options={{ href: null }} />
            <Tabs.Screen name='todoList' options={{
                title: 'To Do List',
                headerShown: false,
                tabBarIcon: ({focused, color, size}) => (
                    <Ionicons 
                        name={focused? 'checkbox' : 'checkbox-outline'} 
                        color={color} 
                        size={size}
                    ></Ionicons>
                  )
            }} />
            <Tabs.Screen name='profile' options={{
                title: 'Profile',
                headerShown: false,
                tabBarIcon: ({focused,color, size}) => (
                    <Ionicons 
                        name={focused? 'person-circle' : 'person-circle-outline'}
                        color={color} 
                        size={size}
                    ></Ionicons>
                )
            }} />
        </Tabs>
    );
}
