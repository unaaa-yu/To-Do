/*
 * To Do List 标签页
 */
import { View, StyleSheet } from 'react-native';
import TaskList from '../src/components/TaskList';

export default function TodoList() {
    return (
        <View style={styles.container}>
            <TaskList />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
});
