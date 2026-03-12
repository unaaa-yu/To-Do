/*
 * app布局：tab布局
 * 两个Tabs分别为：To Do List & Profile
 */
import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';

export default function Layout() {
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
