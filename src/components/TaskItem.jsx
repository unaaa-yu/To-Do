/**
 * TaskItem - 单条任务项
 * 具有复选框、任务标题、删除按钮和编辑功能
 * props: task { id, title, completed }, onToggle, onDelete
 */
import { StyleSheet, View, Text, Pressable, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const FONT = 'NotoSansSC_400Regular';

export default function TaskItem({ task, onToggle, onDelete, onEdit }) {
    return (
        <View style={styles.container}>
            <Pressable
                style={[styles.checkbox, task.completed && styles.checkboxChecked]}
                onPress={() => onToggle(task.id)}
            >
                {task.completed ? (
                    <Ionicons name="checkmark" size={16} color="#FFFFFF" />
                ) : null}
            </Pressable>
            <Pressable style={styles.textWrap} onPress={() => onEdit(task)}>
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.textScrollContent}
                >
                    <Text
                        style={[styles.text, task.completed && styles.textCompleted]}
                        numberOfLines={1}
                        ellipsizeMode="clip"
                    >
                        {task.title}
                    </Text>
                </ScrollView>
            </Pressable>
            <Pressable style={styles.deleteBtn} onPress={() => onDelete(task.id)}>
                <Ionicons name="trash-outline" size={20} color="#D86B85" />
            </Pressable>
        </View>
    );
}

// 样式定义 
const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        paddingHorizontal: 8,
        borderBottomWidth: 1,
        borderBottomColor: '#F5C1CD',
    },
    checkbox: {
        width: 22,
        height: 22,
        borderRadius: 6,
        borderWidth: 2,
        borderColor: '#D86B85',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#FFF7F9',
    },
    checkboxChecked: {
        backgroundColor: '#D86B85',
    },
    textWrap: {
        flex: 1,
        marginLeft: 12,
    },
    textScrollContent: {
        flexGrow: 1,
    },
    text: {
        fontSize: 16,
        color: '#8A3E4E',
        flexShrink: 0,
        fontFamily: FONT,
    },
    textCompleted: {
        textDecorationLine: 'line-through',
        color: '#B7848F',
    },
    deleteBtn: {
        padding: 4,
    },
});
