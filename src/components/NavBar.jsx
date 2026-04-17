/**
 * NavBar - top tab bar for switching between Planned / Completed views
 * Props: activeTab ('planned' or 'completed'), onTabChange callback
 */
import { View, Text, Pressable, StyleSheet } from 'react-native';

const FONT = 'NotoSansSC_400Regular';

export default function NavBar({ activeTab, onTabChange }) {
    return (
        <View style={styles.container}>
            <Pressable
                style={[styles.tab, activeTab === 'planned' && styles.tabActive]}
                onPress={() => onTabChange('planned')}
            >
                <Text style={[styles.tabText, activeTab === 'planned' && styles.tabTextActive]}>
                    Planned
                </Text>
            </Pressable>
            <Pressable
                style={[styles.tab, activeTab === 'completed' && styles.tabActive]}
                onPress={() => onTabChange('completed')}
            >
                <Text style={[styles.tabText, activeTab === 'completed' && styles.tabTextActive]}>
                    Completed
                </Text>
            </Pressable>
        </View>
    );
}

// Styles
const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        borderBottomWidth: 1,
        borderBottomColor: '#F5C1CD',
        marginBottom: 16,
    },
    tab: {
        flex: 1,
        paddingVertical: 12,
        alignItems: 'center',
        justifyContent: 'center',
    },
    tabActive: {
        borderBottomWidth: 2,
        borderBottomColor: '#D86B85',
    },
    tabText: {
        fontSize: 16,
        color: '#B7848F',
        fontFamily: FONT,
    },
    tabTextActive: {
        color: '#8A3E4E',
        fontWeight: '600',
        fontFamily: FONT,
    },
});
