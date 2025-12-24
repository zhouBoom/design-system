import { ref, computed, watch, onMounted, onUnmounted, Ref } from 'vue';

interface FlattenedTreeItem {
  key: string | number;
  label: string;
  level: number;
  hasChildren: boolean;
  expanded: boolean;
  data: any;
  parentKey: string | number | null;
  index: number;
}

interface DragState {
  draggingItem: FlattenedTreeItem | null;
  dropPosition: { index: number; type: 'before' | 'after' | 'child' } | null;
  isDragging: boolean;
  dragOverIndex: number | null;
  dragOverType: 'before' | 'after' | 'child' | null;
}

const useTreeDrag = (flattenedList: Ref<FlattenedTreeItem[]>, itemHeight: Ref<number>) => {
  const dragState = ref<DragState>({
    draggingItem: null,
    dropPosition: null,
    isDragging: false,
    dragOverIndex: null,
    dragOverType: null
  });

  const indicatorStyle = computed(() => {
    if (!dragState.value.dropPosition) return {};
    
    const { index, type } = dragState.value.dropPosition;
    const top = index * itemHeight.value;
    
    if (type === 'before') {
      return {
        top: top + 'px',
        left: '0',
        width: '100%',
        height: '2px',
        backgroundColor: '#2563eb',
        position: 'absolute',
        pointerEvents: 'none' as const,
      };
    } else if (type === 'after') {
      return {
        top: (top + itemHeight.value) + 'px',
        left: '0',
        width: '100%',
        height: '2px',
        backgroundColor: '#2563eb',
        position: 'absolute',
        pointerEvents: 'none' as const,
      };
    } else if (type === 'child') {
      return {
        top: top + 'px',
        left: '20px',
        width: 'calc(100% - 20px)',
        height: itemHeight.value + 'px',
        border: '2px dashed #2563eb',
        position: 'absolute',
        pointerEvents: 'none' as const,
        borderRadius: '4px'
      };
    }
    
    return {};
  });

  const handleDragStart = (e: DragEvent, item: FlattenedTreeItem) => {
    if (e.dataTransfer) {
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', JSON.stringify(item));
    }
    
    dragState.value.draggingItem = item;
    dragState.value.isDragging = true;
  };

  const handleDragOver = (e: DragEvent, item: FlattenedTreeItem) => {
    e.preventDefault();
    
    if (!dragState.value.draggingItem || dragState.value.draggingItem.key === item.key) return;
    
    // 计算鼠标在节点上的位置
    const rect = e.currentTarget.getBoundingClientRect();
    const mouseY = e.clientY - rect.top;
    const halfHeight = rect.height / 2;
    const thirdHeight = rect.height / 3;
    const twoThirdsHeight = (2 * rect.height) / 3;
    
    let dropType: 'before' | 'after' | 'child' = 'after';
    
    if (mouseY < thirdHeight) {
      dropType = 'before';
    } else if (mouseY > twoThirdsHeight) {
      dropType = 'after';
    } else {
      dropType = 'child';
    }
    
    // 校验是否可以拖入（不能拖入自己的子节点）
    const isValidDrop = validateDrop(dragState.value.draggingItem, item, dropType);
    
    if (isValidDrop) {
      dragState.value.dragOverIndex = item.index;
      dragState.value.dragOverType = dropType;
      dragState.value.dropPosition = { index: item.index, type: dropType };
    } else {
      dragState.value.dragOverIndex = null;
      dragState.value.dragOverType = null;
      dragState.value.dropPosition = null;
    }
  };

  const handleDragLeave = () => {
    dragState.value.dragOverIndex = null;
    dragState.value.dragOverType = null;
    dragState.value.dropPosition = null;
  };

  const handleDrop = (e: DragEvent) => {
    e.preventDefault();
    
    if (!dragState.value.draggingItem || !dragState.value.dropPosition) {
      resetDragState();
      return;
    }
    
    const { draggingItem, dropPosition } = dragState.value;
    
    // 执行拖拽操作
    performDrag(draggingItem, dropPosition.index, dropPosition.type);
    
    resetDragState();
  };

  const handleDragEnd = () => {
    resetDragState();
  };

  const validateDrop = (draggingItem: FlattenedTreeItem, targetItem: FlattenedTreeItem, dropType: 'before' | 'after' | 'child') => {
    // 1. 不能拖入自己
    if (draggingItem.key === targetItem.key) return false;
    
    // 2. 不能拖入自己的子节点
    if (dropType === 'child') {
      const isDescendant = isItemDescendant(targetItem, draggingItem);
      if (isDescendant) return false;
    }
    
    // 3. 不能拖入父节点的兄弟节点（如果目标是父节点的兄弟，只能放在前面或后面）
    // 4. 其他情况允许
    return true;
  };

  const isItemDescendant = (parent: FlattenedTreeItem, child: FlattenedTreeItem) => {
    let current = child;
    while (current.parentKey) {
      if (current.parentKey === parent.key) return true;
      const parentItem = flattenedList.value.find(item => item.key === current.parentKey);
      if (!parentItem) break;
      current = parentItem;
    }
    return false;
  };

  const performDrag = (draggingItem: FlattenedTreeItem, targetIndex: number, dropType: 'before' | 'after' | 'child') => {
    // 1. 找到拖拽项在flat列表中的位置
    const dragIndex = flattenedList.value.findIndex(item => item.key === draggingItem.key);
    if (dragIndex === -1) return;
    
    // 2. 从flat列表中移除拖拽项
    const [draggedItem] = flattenedList.value.splice(dragIndex, 1);
    
    // 3. 从原父节点的children中移除拖拽项
    if (draggedItem.parentKey !== null) {
      const originalParent = flattenedList.value.find(item => item.key === draggedItem.parentKey);
      if (originalParent && originalParent.data.children) {
        originalParent.data.children = originalParent.data.children.filter((child: any) => child.id !== draggedItem.key);
        // 如果原父节点没有子节点了，更新它的hasChildren属性
        if (originalParent.data.children.length === 0) {
          originalParent.hasChildren = false;
        }
      }
    }
    
    // 4. 确定插入位置
    let insertIndex = targetIndex;
    
    if (dropType === 'before') {
      // 插入到目标项之前
      insertIndex = targetIndex;
      // 更新拖拽项的父节点（如果是同级移动，父节点不变）
      if (flattenedList.value[targetIndex].parentKey !== null) {
        draggedItem.parentKey = flattenedList.value[targetIndex].parentKey;
        draggedItem.level = flattenedList.value[targetIndex].level;
      } else {
        // 如果是根节点，父节点为null
        draggedItem.parentKey = null;
        draggedItem.level = 0;
      }
    } else if (dropType === 'after') {
      // 插入到目标项之后
      insertIndex = targetIndex + 1;
      // 更新拖拽项的父节点（如果是同级移动，父节点不变）
      if (flattenedList.value[targetIndex].parentKey !== null) {
        draggedItem.parentKey = flattenedList.value[targetIndex].parentKey;
        draggedItem.level = flattenedList.value[targetIndex].level;
      } else {
        // 如果是根节点，父节点为null
        draggedItem.parentKey = null;
        draggedItem.level = 0;
      }
    } else if (dropType === 'child') {
      // 成为目标项的子节点
      insertIndex = targetIndex + 1;
      
      // 更新拖拽项的父节点
      draggedItem.parentKey = flattenedList.value[targetIndex].key;
      draggedItem.level = flattenedList.value[targetIndex].level + 1;
      
      // 如果目标项是折叠的，需要展开它
      if (!flattenedList.value[targetIndex].expanded) {
        flattenedList.value[targetIndex].expanded = true;
      }
      
      // 设置目标项的hasChildren属性为true，显示展开收起按钮
      flattenedList.value[targetIndex].hasChildren = true;
      
      // 将拖拽项添加到目标项的children数组中
      if (!flattenedList.value[targetIndex].data.children) {
        flattenedList.value[targetIndex].data.children = [];
      }
      flattenedList.value[targetIndex].data.children.push(draggedItem.data);
    }
    
    // 5. 插入拖拽项到新位置
    flattenedList.value.splice(insertIndex, 0, draggedItem);
    
    // 6. 更新所有项的index
    flattenedList.value.forEach((item, index) => {
      item.index = index;
    });
  };

  const resetDragState = () => {
    dragState.value.draggingItem = null;
    dragState.value.dropPosition = null;
    dragState.value.isDragging = false;
    dragState.value.dragOverIndex = null;
    dragState.value.dragOverType = null;
  };

  return {
    dragState,
    indicatorStyle,
    handleDragStart,
    handleDragOver,
    handleDragLeave,
    handleDrop,
    handleDragEnd
  };
};

export default useTreeDrag;