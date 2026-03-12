/**
 * TaskList - 任务列表组件
 */
import { useState, useEffect, useMemo } from 'react';
import { View, Text, TextInput, StyleSheet, Pressable, FlatList, Modal, Animated } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Calendar } from 'react-native-calendars';
import TaskItem from './TaskItem';
import NavBar from './NavBar';
import { fetchTasks, createTask, updateTask, deleteTask as deleteTaskApi } from '../services/api';

// 随机生成任务 ID 
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

const FONT = 'NotoSansSC_400Regular';

export default function TaskList() {
    const [task, setTask] = useState('');           // 当前输入框内容
    const [tasks, setTasks] = useState([]);         // 任务数组 { id, title, completed }
    const [activeTab, setActiveTab] = useState('planned');  // 当前分区：planned或completed
    const [selectedDate, setSelectedDate] = useState(() => formatDateKey(new Date()));
    const [showCalendar, setShowCalendar] = useState(false);
    const dateLabel = useMemo(() => formatDateLabel(selectedDate), [selectedDate]);
    const [calendarFade] = useState(() => new Animated.Value(1));
    const [editingTaskId, setEditingTaskId] = useState(null);
    const [editingTitle, setEditingTitle] = useState('');
    const [showEditModal, setShowEditModal] = useState(false);

    // 日期变化时：从服务端拉取
    useEffect(() => {
        fetchTasks(selectedDate)
            .then(setTasks([]))
            .catch(() => setTasks([]));
    }, [selectedDate]);

    // 新增任务
    const addTask = async () => {
        const title = task.trim();
        if (!title) return;
        const newTask = { id: generateId(), title, completed: false };
        setTasks([...tasks, newTask]);
        setTask('');
        const created = await createTask(newTask, selectedDate);
        if (created && created.id !== newTask.id) {
            setTasks((prev) => prev.map((t) => (t.id === newTask.id ? { ...t, id: created.id } : t)));
        }
    };

    // 切换任务完成状态
    const toggleTask = async (id) => {
        const next = tasks.map((t) =>
            t.id === id ? { ...t, completed: !t.completed } : t
        );
        const item = next.find((t) => t.id === id);
        setTasks(next);
        if (item) await updateTask(id, { completed: item.completed }, selectedDate);
    };

    // 删除任务
    const deleteTask = async (id) => {
        setTasks(tasks.filter((t) => t.id !== id));
        await deleteTaskApi(id, selectedDate);
    };

    // 打开编辑弹窗
    const openEdit = (taskItem) => {
        setEditingTaskId(taskItem.id);
        setEditingTitle(taskItem.title);
        setShowEditModal(true);
    };

    // 保存编辑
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

    // 按完成状态筛选：计划中 / 已完成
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
                    placeholder="输入任务..."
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
                            ? '暂无待办事项'
                            : '暂无已完成事项'}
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
                            <Text style={styles.calendarTitle}>选择日期</Text>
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
                        <Text style={styles.editTitle}>编辑任务</Text>
                        <TextInput
                            value={editingTitle}
                            onChangeText={setEditingTitle}
                            style={styles.editInput}
                            placeholder="修改任务内容..."
                            placeholderTextColor="#B7848F"
                            autoFocus
                            onSubmitEditing={saveEdit}
                        />
                        <View style={styles.editActions}>
                            <Pressable style={styles.editBtnSecondary} onPress={() => setShowEditModal(false)}>
                                <Text style={styles.editBtnTextSecondary}>取消</Text>
                            </Pressable>
                            <Pressable style={styles.editBtnPrimary} onPress={saveEdit}>
                                <Text style={styles.editBtnTextPrimary}>保存</Text>
                            </Pressable>
                        </View>
                    </View>
                </Pressable>
            </Modal>
        </SafeAreaView>
    );
}

// 样式定义 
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
        height: 44,
        borderWidth: 1,
        borderColor: '#F5C1CD',
        borderRadius: 22,
        paddingHorizontal: 14,
        backgroundColor: '#FFF7F9',
        color: '#8A3E4E',
        fontFamily: FONT,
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

// 把 Date 对象转成字符串 YYYY-MM-DD，用于存储请求的日期 key
function formatDateKey(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
}

// 把 YYYY-MM-DD 转成显示用的 YYYY/MM/DD。
// 如果格式不对，就原样返回。
function formatDateLabel(dateKey) {
    const parts = dateKey.split('-').map((n) => parseInt(n, 10));
    if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) return dateKey;
    const [y, m, d] = parts;
    return `${y}/${String(m).padStart(2, '0')}/${String(d).padStart(2, '0')}`;
}

// 基于当前 dateKey 前进或后退 deltaDays 天，返回新的 YYYY-MM-DD
// 如果 dateKey 不合法，退回到今天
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
