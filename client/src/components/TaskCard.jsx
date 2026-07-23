import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Edit2 } from 'lucide-react';
import { useState } from 'react';
import axios from 'axios';

export default function TaskCard({ task, onClick, onUpdate }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task._id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(task.title);

  const handleUpdateTitle = async () => {
    if (!editTitle.trim() || editTitle === task.title) {
      setIsEditing(false);
      return;
    }
    try {
      // Assuming user token is accessible via local storage or we just pass it down,
      // but wait, we need token. Let's just grab it from local storage directly for simplicity,
      // since we don't have useAuth here.
      const user = JSON.parse(localStorage.getItem('user'));
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      await axios.patch(`http://localhost:5000/api/tasks/${task._id}`, { title: editTitle }, config);
      if (onUpdate) onUpdate({ ...task, title: editTitle });
      setIsEditing(false);
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div 
      ref={setNodeRef} 
      style={style} 
      {...attributes} 
      {...listeners}
      onClick={() => onClick(task)}
      className="bg-[var(--bg-color)] border border-[var(--glass-border)] p-4 rounded-xl shadow-sm hover:shadow-md cursor-grab active:cursor-grabbing transition-shadow"
    >
      <div className="flex justify-between items-start mb-2">
        <div className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full ${
          task.priority === 'high' ? 'bg-red-500/20 text-red-500' : 
          task.priority === 'low' ? 'bg-green-500/20 text-green-500' : 
          'bg-yellow-500/20 text-yellow-500'
        }`}>
          {task.priority}
        </div>
        {!isEditing && (
          <button 
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => { e.stopPropagation(); setIsEditing(true); setEditTitle(task.title); }}
            className="p-1 bg-white/5 hover:bg-pink-500 rounded text-[var(--text-color)] hover:text-white transition-colors"
            title="Rename Task"
          >
            <Edit2 size={12} />
          </button>
        )}
      </div>
      
      {isEditing ? (
        <input 
          autoFocus
          type="text"
          value={editTitle}
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => e.stopPropagation()}
          onChange={(e) => setEditTitle(e.target.value)}
          onBlur={() => handleUpdateTitle()}
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleUpdateTitle();
            if (e.key === 'Escape') setIsEditing(false);
          }}
          className="w-full bg-black/10 dark:bg-white/10 border border-pink-500/50 rounded p-1 mb-3 font-medium text-sm outline-none focus:ring-1 focus:ring-pink-500 text-[var(--text-color)]"
        />
      ) : (
        <p className="font-medium text-sm leading-tight mb-3">{task.title}</p>
      )}
      
      {task.assignees && task.assignees.length > 0 && (
        <div className="flex -space-x-1">
          {task.assignees.map((user, i) => (
            <div 
              key={user?._id || i} 
              className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold text-white border-2 border-[var(--bg-color)]"
              style={{ backgroundColor: ['#ec4899', '#6366f1', '#14b8a6', '#f59e0b'][i % 4] }}
              title={user?.name || 'Unknown'}
            >
              {user?.name?.charAt(0).toUpperCase() || '?'}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
