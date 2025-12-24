import { ref, onMounted, onUnmounted } from 'vue';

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
  isDragging: boolean;
  draggedItem: FlattenedTreeItem | null;
  dragPosition: { x: number; y: number } | null;
}

interface DropZone {
  item: FlattenedTreeItem | null;
  position: 'before' | 'after' | 'inside' | null;
  element: HTMLElement | null;
}

export function useTreeDrag(containerRef: any, flattenedList: any, emit: any) {
  const dragState = ref<DragState>({
    isDragging: false,
    draggedItem: null,
    dragPosition: null
  });

  const dropZone = ref<DropZone>({
    item: null,
    position: null,
    element: null
  });

  const dragPreview = ref<HTMLDivElement | null>(null);
  const dragIndicator = ref<HTMLDivElement | null>(null);

  // 创建拖拽预览元素
  const createDragPreview = () => {
    if (dragPreview.value) {
      document.body.removeChild(dragPreview.value);
    }

    dragPreview.value = document.createElement('div');
    dragPreview.value.style.position = 'fixed';
    dragPreview.value.style.pointerEvents = 'none';
    dragPreview.value.style.zIndex = '9999';
    dragPreview.value.style.background = '#f3f4f6';
    dragPreview.value.style.border = '1px solid #e5e7eb';
    dragPreview.value.style.borderRadius = '4px';
    dragPreview.value.style.padding = '8px 12px';
    dragPreview.value.style.fontSize = '14px';
    dragPreview.value.style.color = '#374151';
    dragPreview.value.style.boxShadow = '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)';
    dragPreview.value.style.opacity = '0.9';
    dragPreview.value.style.display = 'none';

    document.body.appendChild(dragPreview.value);
  };

  // 创建拖拽指示线
  const createDragIndicator = () => {
    if (dragIndicator.value) {
      containerRef.value.removeChild(dragIndicator.value);
    }

    dragIndicator.value = document.createElement('div');
    dragIndicator.value.style.position = 'absolute';
    dragIndicator.value.style.zIndex = '9998';
    dragIndicator.value.style.width = '100%';
    dragIndicator.value.style.height = '2px';
    dragIndicator.value.style.background = '#3b82f6';
    dragIndicator.value.style.display = 'none';
    dragIndicator.value.style.pointerEvents = 'none';

    containerRef.value.appendChild(dragIndicator.value);
  };

  // 计算拖拽位置
  const calculateDragPosition = (e: DragEvent) => {
    if (!containerRef.value) return;

    const rect = containerRef.value.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    dragState.value.dragPosition = { x, y };
  };

  // 计算插入位置
  const calculateDropZone = (e: DragEvent) => {
    if (!containerRef.value || !dragState.value.draggedItem) return;

    const rect = containerRef.value.getBoundingClientRect();
    const clientY = e.clientY;

    // 查找当前悬停的节点
    const items = Array.from(containerRef.value.querySelectorAll('.tree-item'));
    let hoveredItem = null;

    for (const item of items) {
      const itemRect = item.getBoundingClientRect();
      if (clientY >= itemRect.top && clientY <= itemRect.bottom) {
        hoveredItem = item;
        break;
      }
    }

    if (!hoveredItem) {
      dropZone.value = { item: null, position: null, element: null };
      return;
    }

    // 获取节点数据
    const itemIndex = parseInt(hoveredItem.getAttribute('data-index') || '0');
    const item = flattenedList.value[itemIndex];

    // 计算鼠标在节点内的位置
    const itemRect = hoveredItem.getBoundingClientRect();
    const itemHeight = itemRect.height;
    const relativeY = clientY - itemRect.top;
    const itemCenter = itemHeight / 2;
    const threshold = itemHeight / 4;

    let position: 'before' | 'after' | 'inside' | null = null;

    if (relativeY < itemCenter - threshold) {
      position = 'before';
    } else if (relativeY > itemCenter + threshold) {
      position = 'after';
    } else {
      position = 'inside';
    }

    // 检查是否是合法操作
    if (isValidDrop(item, position)) {
      dropZone.value = { item, position, element: hoveredItem };
    } else {
      dropZone.value = { item: null, position: null, element: null };
    }
  };

  // 检查是否是合法的拖拽操作
  const isValidDrop = (targetItem: FlattenedTreeItem, position: 'before' | 'after' | 'inside') => {
    if (!dragState.value.draggedItem) return false;

    const draggedItem = dragState.value.draggedItem;

    // 不能拖到自己身上
    if (draggedItem.key === targetItem.key) return false;

    // 不能拖到自己的子节点里
    if (position === 'inside') {
      if (isDescendant(draggedItem, targetItem)) {
        return false;
      }
    }

    // 不能拖到自己的父节点前面（会导致结构混乱）
    if (position === 'before' && draggedItem.parentKey === targetItem.key) {
      return false;
    }

    return true;
  };

  // 检查是否是后代节点
  const isDescendant = (parent: FlattenedTreeItem, child: FlattenedTreeItem) => {
    if (child.parentKey === parent.key) return true;
    
    const ancestor = flattenedList.value.find(item => item.key === child.parentKey);
    if (ancestor) {
      return isDescendant(parent, ancestor);
    }
    
    return false;
  };

  // 更新拖拽预览位置
  const updateDragPreview = (e: DragEvent) => {
    if (!dragPreview.value) return;

    const previewWidth = dragPreview.value.offsetWidth;
    const previewHeight = dragPreview.value.offsetHeight;

    dragPreview.value.style.left = `${e.clientX - previewWidth / 2}px`;
    dragPreview.value.style.top = `${e.clientY - previewHeight / 2}px`;
  };

  // 更新拖拽指示线位置
  const updateDragIndicator = () => {
    if (!dragIndicator.value || !dropZone.value.element || !dropZone.value.position) {
      dragIndicator.value?.style.setProperty('display', 'none');
      return;
    }

    const itemRect = dropZone.value.element.getBoundingClientRect();
    const containerRect = containerRef.value.getBoundingClientRect();
    const containerTop = containerRect.top;
    const containerLeft = containerRect.left;

    switch (dropZone.value.position) {
      case 'before':
        dragIndicator.value.style.setProperty('top', `${itemRect.top - containerTop}px`);
        dragIndicator.value.style.setProperty('height', '2px');
        dragIndicator.value.style.setProperty('left', '0');
        break;
      case 'after':
        dragIndicator.value.style.setProperty('top', `${itemRect.bottom - containerTop}px`);
        dragIndicator.value.style.setProperty('height', '2px');
        dragIndicator.value.style.setProperty('left', '0');
        break;
      case 'inside':
        dragIndicator.value.style.setProperty('top', `${itemRect.top - containerTop}px`);
        dragIndicator.value.style.setProperty('height', `${itemRect.height}px`);
        dragIndicator.value.style.setProperty('left', `${itemRect.left - containerLeft + 20}px`);
        dragIndicator.value.style.setProperty('width', '2px');
        break;
    }

    dragIndicator.value.style.setProperty('display', 'block');
  };

  // 开始拖拽
  const handleDragStart = (e: DragEvent, item: FlattenedTreeItem) => {
    dragState.value.isDragging = true;
    dragState.value.draggedItem = item;

    // 设置拖拽数据
    if (e.dataTransfer) {
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', JSON.stringify(item));
    }

    // 创建拖拽预览
    createDragPreview();
    if (dragPreview.value) {
      dragPreview.value.textContent = item.label;
      dragPreview.value.style.display = 'block';
      updateDragPreview(e);
    }

    // 禁用容器滚动
    containerRef.value.style.overflow = 'hidden';

    // 添加拖拽中样式
    const items = Array.from(containerRef.value.querySelectorAll('.tree-item'));
    for (const node of items) {
      const itemIndex = parseInt(node.getAttribute('data-index') || '0');
      if (itemIndex === item.index) {
        node.classList.add('dragging');
        break;
      }
    }
  };

  // 拖拽中
  const handleDragOver = (e: DragEvent) => {
    e.preventDefault();
    
    if (e.dataTransfer) {
      e.dataTransfer.dropEffect = 'move';
    }

    calculateDragPosition(e);
    calculateDropZone(e);
    updateDragPreview(e);
    updateDragIndicator();

    // 更新拖拽悬停样式
    const items = Array.from(containerRef.value.querySelectorAll('.tree-item'));
    for (const node of items) {
      node.classList.remove('dragover');
    }

    if (dropZone.value.element) {
      dropZone.value.element.classList.add('dragover');
    }
  };

  // 拖拽结束
  const handleDragEnd = () => {
    dragState.value.isDragging = false;
    dragState.value.draggedItem = null;
    dragState.value.dragPosition = null;

    dropZone.value = { item: null, position: null, element: null };

    if (dragPreview.value) {
      dragPreview.value.style.display = 'none';
    }

    if (dragIndicator.value) {
      dragIndicator.value.style.display = 'none';
    }

    // 恢复容器滚动
    containerRef.value.style.overflow = 'auto';

    // 移除所有拖拽相关样式
    const items = Array.from(containerRef.value.querySelectorAll('.tree-item'));
    for (const node of items) {
      node.classList.remove('dragging');
      node.classList.remove('dragover');
    }
  };

  // 放置
  const handleDrop = (e: DragEvent) => {
    e.preventDefault();

    if (!dragState.value.draggedItem || !dropZone.value.item || !dropZone.value.position) return;

    const draggedItem = dragState.value.draggedItem;
    const targetItem = dropZone.value.item;
    const position = dropZone.value.position;

    // 执行拖拽操作
    executeDrag(draggedItem, targetItem, position);
  };

  // 执行拖拽操作
  const executeDrag = (draggedItem: FlattenedTreeItem, targetItem: FlattenedTreeItem, position: 'before' | 'after' | 'inside') => {
    // 1. 从原位置移除
    const draggedIndex = flattenedList.value.findIndex(item => item.key === draggedItem.key);
    if (draggedIndex === -1) return;

    // 2. 确定新位置
    let newIndex = flattenedList.value.findIndex(item => item.key === targetItem.key);
    
    if (position === 'after') {
      newIndex += 1;
    } else if (position === 'inside') {
      // 找到第一个子节点的位置
      const firstChildIndex = flattenedList.value.findIndex(item => item.parentKey === targetItem.key && item.index > targetItem.index);
      if (firstChildIndex !== -1) {
        newIndex = firstChildIndex;
      } else {
        newIndex += 1;
      }
    }

    // 3. 移动节点
    if (draggedIndex !== newIndex) {
      const [movedItem] = flattenedList.value.splice(draggedIndex, 1);
      flattenedList.value.splice(newIndex, 0, movedItem);

      // 4. 更新索引
      for (let i = 0; i < flattenedList.value.length; i++) {
        flattenedList.value[i].index = i;
      }

      // 5. 更新父节点关系和数据结构
      if (position === 'inside') {
        // 更新移动的节点
        movedItem.parentKey = targetItem.key;
        movedItem.level = targetItem.level + 1;
        movedItem.expanded = false; // 新添加的节点默认收起
        
        // 更新目标节点的hasChildren属性
        targetItem.hasChildren = true;
        
        // 初始化目标节点的data.children数组（如果不存在）
        if (!targetItem.data.children) {
          targetItem.data.children = [];
        }
        
        // 将移动的节点数据添加到目标节点的data.children数组中
        targetItem.data.children.push(movedItem.data);
        
        // 从扁平数组中移除移动的节点的所有子节点（因为目标节点默认收起）
        let removeCount = 0;
        let i = newIndex + 1;
        while (i < flattenedList.value.length && flattenedList.value[i].parentKey === movedItem.key) {
          removeCount++;
          i++;
        }
        if (removeCount > 0) {
          flattenedList.value.splice(newIndex + 1, removeCount);
        }
        
        // 更新索引
        for (let j = 0; j < flattenedList.value.length; j++) {
          flattenedList.value[j].index = j;
        }
      } else {
        // 保持相同的父节点
        movedItem.parentKey = targetItem.parentKey;
        movedItem.level = targetItem.level;
      }

      // 6. 通知外部更新数据
      console.log('拖拽完成:', { draggedItem, targetItem, position });
      emit('drag', draggedItem, targetItem, position);
    }
  };

  // 初始化拖拽事件
  const initDragEvents = () => {
    if (!containerRef.value) return;

    containerRef.value.addEventListener('dragover', handleDragOver);
    containerRef.value.addEventListener('drop', handleDrop);
    containerRef.value.addEventListener('dragend', handleDragEnd);
  };

  // 清理拖拽事件
  const cleanupDragEvents = () => {
    if (!containerRef.value) return;

    containerRef.value.removeEventListener('dragover', handleDragOver);
    containerRef.value.removeEventListener('drop', handleDrop);
    containerRef.value.removeEventListener('dragend', handleDragEnd);
  };

  onMounted(() => {
    createDragIndicator();
    initDragEvents();
  });

  onUnmounted(() => {
    cleanupDragEvents();
    
    if (dragPreview.value) {
      document.body.removeChild(dragPreview.value);
    }
    
    if (dragIndicator.value) {
      containerRef.value.removeChild(dragIndicator.value);
    }
  });

  return {
    dragState,
    dropZone,
    handleDragStart,
    handleDragEnd,
    handleDragOver,
    handleDrop
  };
}
