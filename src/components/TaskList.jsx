/**
 * TaskList - task list component
 */
import { useState, useEffect, useMemo } from 'react';
import { View, Text, TextInput, StyleSheet, Pressable, FlatList, Modal, Animated } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Calendar } from 'react-native-calendars';
import TaskItem from './TaskItem';
import NavBar from './NavBar';
import { fetchTasks, createTask, updateTask, deleteTask as deleteTaskApi } from '../services/api';

// Generate a random task ID
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

const FONT = 'NotoSansSC_400Regular';

export default function TaskList() {
    const [task, setTask] = useState('');           // current input value
    const [tasks, setTasks] = useState([]);         // task array { id, title, completed }
    const [activeTab, setActiveTab] = useState('planned');  // active tab: planned or completed
    const [selectedDate, setSelectedDate] = useState(() => formatDateKey(new Date()));
    const [showCalendar, setShowCalendar] = useState(false);
    const dateLabel = useMemo(() => formatDateLabel(selectedDate), [selectedDate]);
    const [calendarFade] = useState(() => new Animated.Value(1));
    const [editingTaskId, setEditingTaskId] = useState(null);
    const [editingTitle, setEditingTitle] = useState('');
    const [showEditModal, setShowEditModal] = useState(false);

    // Fetch tasks from server when date changes
    useEffect(() => {
        fetchTasks(selectedDate)
            .then((serverTasks) => {
                setTasks(Array.isArray(serverTasks) ? serverTasks : []);
            })
            .catch(() => setTasks([]));
    }, [selectedDate]);

    // Add a new task
    const addTask = async () => {
        const title = task.trim();
        if (!title) return;
        const newTask = { id: generateId(), title, completed: false };
        setTasks([...tasks, newTask]);
        setTask('');
        await createTask(newTask, selectedDate);
    };

    // Toggle task completion
    const toggleTask = async (id) => {
        const next = tasks.map((t) =>
            t.id === id ? { ...t, completed: !t.completed } : t
        );
        const item = next.find((t) => t.id === id);
        setTasks(next);
        if (item) await updateTask(id, { completed: item.completed }, selectedDate);
    };

    // Delete a task
    const deleteTask = async (id) => {
        setTasks(tasks.filter((t) => t.id !== id));
        await deleteTaskApi(id, selectedDate);
    };

    // Open the edit modal
    const openEdit = (taskItem) => {
        setEditingTaskId(taskItem.id);
        setEditingTitle(taskItem.title);
        setShowEditModal(true);
    };

    // Save edits
    const saveEdit = async () => {
        const nextTitle = editingTitle.trim();
        if (!nextTitle) return;
        setTasks((prev) =>
            prev.map((t) => (t.id === editingTaskId ? { ...t, title: nextTitle } : t))
        );
        await updateTask(editingTaskId, { title: nextTitle }, selectedDate);
        setShowEditModal(false);
        setEditingTaskId(null);
        setEditingTitle('');
    };

    // Filter by completion status: planned / completed
    const plannedTasks = tasks.filter((t) => !t.completed);
    const completedTasks = tasks.filter((t) => t.completed);
    const list = activeTab === 'planned' ? plannedTasks : completedTasks;

    const renderItem = ({ item }) => (
        <TaskItem
            task={item}
            onToggle={toggleTask}
            onDelete={deleteTask}
            onEdit={openEdit}
        />
    );

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <View style={styles.header}>
                <Text style={styles.title}>To Do List</Text>
                <View style={styles.dateRow}>
                    <Pressable
                        style={styles.dateBtn}
                        onPress={() => setSelectedDate((d) => shiftDateKey(d, -1))}
                    >
                        <Ionicons name="chevron-back" size={18} color="#B45A6A" />
                    </Pressable>
                    <Pressable
                        style={styles.datePill}
                        onPress={() => setShowCalendar(true)}
                    >
                        <Text style={styles.dateText}>{dateLabel}</Text>
                    </Pressable>
                    <Pressable
                        style={styles.dateBtn}
                        onPress={() => setSelectedDate((d) => shiftDateKey(d, 1))}
                    >
                        <Ionicons name="chevron-forward" size={18} color="#B45A6A" />
                    </Pressable>
                </View>
            </View>
            <View style={styles.inputRow}>
                <TextInput
                    value={task}
                    onChangeText={setTask}
                    placeholder="Add a task..."
                    style={styles.input}
                    onSubmitEditing={addTask}
                    placeholderTextColor="#B7848F"
                />
                <Pressable style={styles.addButton} onPress={addTask}>
                    <Ionicons name="add" size={24} color="#fff" />
                </Pressable>
            </View>

            <NavBar activeTab={activeTab} onTabChange={setActiveTab} />

            {list.length === 0 ? (
                <View style={styles.empty}>
                    <Text style={styles.emptyText}>
                        {activeTab === 'planned'
                            ? 'No pending tasks'
                            : 'No completed tasks'}
                    </Text>
                </View>
            ) : (
                <FlatList
                    data={list}
                    keyExtractor={(item) => item.id}
                    renderItem={renderItem}
                    style={styles.list}
                />
            )}

            <Modal visible={showCalendar} transparent animationType="fade">
                <Pressable style={styles.modalBackdrop} onPress={() => setShowCalendar(false)}>
                    <View style={styles.calendarSheet}>
                        <View style={styles.calendarHeader}>
                            <Text style={styles.calendarTitle}>Select Date</Text>
                            <Pressable onPress={() => setShowCalendar(false)}>
                                <Ionicons name="close" size={20} color="#8A3E4E" />
                            </Pressable>
                        </View>
                        <Animated.View style={{ opacity: calendarFade }}>
                            <Calendar
                                current={selectedDate}
                                onDayPress={(day) => {
                                    setSelectedDate(day.dateString);
                                    setShowCalendar(false);
                                }}
                                onMonthChange={() => {
                                    calendarFade.setValue(0.4);
                                    Animated.timing(calendarFade, {
                                        toValue: 1,
                                        duration: 220,
                                        useNativeDriver: true,
                                    }).start();
                                }}
                                hideArrows={false}
                                renderArrow={(direction) => (
                                    <Ionicons
                                        name={direction === 'left' ? 'chevron-back' : 'chevron-forward'}
                                        size={18}
                                        color="#D86B85"
                                    />
                                )}
                                markedDates={{
                                    [selectedDate]: { selected: true, selectedColor: '#D86B85' },
                                }}
                            theme={{
                                backgroundColor: '#FFF7F9',
                                calendarBackground: '#FFF7F9',
                                textSectionTitleColor: '#B7848F',
                                selectedDayBackgroundColor: '#D86B85',
                                selectedDayTextColor: '#FFFFFF',
                                todayTextColor: '#D86B85',
                                dayTextColor: '#8A3E4E',
                                monthTextColor: '#8A3E4E',
                                arrowColor: '#D86B85',
                                textDisabledColor: '#E5B8C4',
                                textDayFontFamily: FONT,
                                textMonthFontFamily: FONT,
                                textDayHeaderFontFamily: FONT,
                                textDayStyle: { marginTop: -2 },
                            }}
                                enableSwipeMonths={false}
                                disableMonthChange
                                style={styles.calendar}
                            />
                        </Animated.View>
                    </View>
                </Pressable>
            </Modal>

            <Modal visible={showEditModal} transparent animationType="fade">
                <Pressable style={styles.modalBackdrop} onPress={() => setShowEditModal(false)}>
                    <View style={styles.editSheet}>
                        <Text style={styles.editTitle}>Edit Task</Text>
                        <TextInput
                            value={editingTitle}
                            onChangeText={setEditingTitle}
                            style={styles.editInput}
                            placeholder="Edit task content..."
                            placeholderTextColor="#B7848F"
                            autoFocus
                            onSubmitEditing={saveEdit}
                        />
                        <View style={styles.editActions}>
                            <Pressable style={styles.editBtnSecondary} onPress={() => setShowEditModal(false)}>
                                <Text style={styles.editBtnTextSecondary}>Cancel</Text>
                            </Pressable>
                            <Pressable style={styles.editBtnPrimary} onPress={saveEdit}>
                                <Text style={styles.editBtnTextPrimary}>Save</Text>
                            </Pressable>
                        </View>
                    </View>
                </Pressable>
            </Modal>
        </SafeAreaView>
    );
}

// Styles
const styles = StyleSheet.create({
    container: {
        flex: 1,
        width: '100%',
        paddingHorizontal: 16,
        paddingTop: 12,
        backgroundColor: '#FFF1F4',
    },
    header: {
        marginBottom: 10,
    },
    title: {
        fontSize: 26,
        fontWeight: '700',
        color: '#8A3E4E',
        marginBottom: 14,
        textAlign: 'center',
        fontFamily: FONT,
    },
    dateRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        marginTop: 2,
    },
    dateBtn: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: '#FFE4EA',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#F5C1CD',
    },
    datePill: {
        flex: 1,
        paddingVertical: 8,
        paddingHorizontal: 14,
        borderRadius: 18,
        backgroundColor: '#FFE4EA',
        borderWidth: 1,
        borderColor: '#F5C1CD',
        alignItems: 'center',
    },
    modalBackdrop: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.35)',
        justifyContent: 'center',
        padding: 20,
    },
    calendarSheet: {
        backgroundColor: '#FFF7F9',
        borderRadius: 16,
        padding: 12,
        borderWidth: 1,
        borderColor: '#F5C1CD',
    },
    calendarHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 6,
        paddingBottom: 8,
    },
    calendarTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: '#8A3E4E',
        fontFamily: FONT,
    },
    calendar: {
        borderRadius: 12,
        overflow: 'hidden',
    },
    editSheet: {
        backgroundColor: '#FFF7F9',
        borderRadius: 16,
        padding: 16,
        borderWidth: 1,
        borderColor: '#F5C1CD',
    },
    editActions: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        gap: 10,
        marginTop: 12,
    },
    editBtnSecondary: {
        paddingVertical: 8,
        paddingHorizontal: 14,
        borderRadius: 10,
        backgroundColor: '#FFE4EA',
        borderWidth: 1,
        borderColor: '#F5C1CD',
    },
    editBtnPrimary: {
        paddingVertical: 8,
        paddingHorizontal: 14,
        borderRadius: 10,
        backgroundColor: '#D86B85',
    },
    dateText: {
        color: '#8A3E4E',
        fontWeight: '600',
        fontFamily: FONT,
    },
    inputRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 16,
    },
    input: {
        flex: 1,
        minHeight: 44,
        borderWidth: 1,
        borderColor: '#F5C1CD',
        borderRadius: 22,
        paddingHorizontal: 14,
        paddingVertical: 6,
        backgroundColor: '#FFF7F9',
        color: '#8A3E4E',
        fontFamily: FONT,
        textAlignVertical: 'center',
    },
    addButton: {
        marginLeft: 12,
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: '#F4A7B9',
        justifyContent: 'center',
        alignItems: 'center',
    },
    list: {
        flex: 1,
    },
    empty: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    emptyText: {
        fontSize: 16,
        color: '#B7848F',
        fontFamily: FONT,
    },
    editTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: '#8A3E4E',
        marginBottom: 10,
        fontFamily: FONT,
    },
    editInput: {
        height: 44,
        borderWidth: 1,
        borderColor: '#F5C1CD',
        borderRadius: 10,
        paddingHorizontal: 12,
        backgroundColor: '#FFF1F4',
        color: '#8A3E4E',
        fontFamily: FONT,
    },
    editBtnTextSecondary: {
        color: '#8A3E4E',
        fontWeight: '600',
        fontFamily: FONT,
    },
    editBtnTextPrimary: {
        color: '#FFFFFF',
        fontWeight: '600',
        fontFamily: FONT,
    },
});

// Convert a Date object to YYYY-MM-DD string for API date key
function formatDateKey(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
}

// Convert YYYY-MM-DD to display format YYYY/MM/DD; returns input unchanged if invalid
function formatDateLabel(dateKey) {
    const parts = dateKey.split('-').map((n) => parseInt(n, 10));
    if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) return dateKey;
    const [y, m, d] = parts;
    return `${y}/${String(m).padStart(2, '0')}/${String(d).padStart(2, '0')}`;
}

// Shift dateKey forward or backward by deltaDays; falls back to today if dateKey is invalid
function shiftDateKey(dateKey, deltaDays) {
    const parts = dateKey.split('-').map((n) => parseInt(n, 10));
    if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) {
        return formatDateKey(new Date());
    }
    const [y, m, d] = parts;
    const date = new Date(y, m - 1, d);
    date.setDate(date.getDate() + deltaDays);
    return formatDateKey(date);
}
