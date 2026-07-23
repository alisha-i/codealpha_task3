import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { ArrowLeft, Plus, Users, UserPlus, Edit2 } from 'lucide-react';
import { DndContext, closestCorners } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import TaskCard from '../components/TaskCard';
import TaskModal from '../components/TaskModal';

export default function ProjectBoard() {
  const { id: projectId } = useParams();
  const { user } = useAuth();
  const [project, setProject] = useState(null);
  const [board, setBoard] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskPriority, setNewTaskPriority] = useState('medium');
  const [addingToColumn, setAddingToColumn] = useState(null);
  const [selectedTask, setSelectedTask] = useState(null);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [isEditingProjectName, setIsEditingProjectName] = useState(false);
  const [editProjectName, setEditProjectName] = useState('');

  useEffect(() => {
    fetchProjectAndBoard();
  }, [projectId]);

  const fetchProjectAndBoard = async () => {
    try {
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      // Fetch Project
      const projRes = await axios.get(`http://localhost:5000/api/projects/${projectId}`, config);
      setProject(projRes.data);
      
      // Fetch Board
      const boardRes = await axios.get(`http://localhost:5000/api/projects/${projectId}/boards`, config);
      if (boardRes.data.length > 0) {
        const currentBoard = boardRes.data[0];
        setBoard(currentBoard);
        const taskRes = await axios.get(`http://localhost:5000/api/boards/${currentBoard._id}/tasks`, config);
        setTasks(taskRes.data);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateProjectName = async () => {
    if (!editProjectName.trim() || editProjectName === project.name) {
      setIsEditingProjectName(false);
      return;
    }
    try {
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      const res = await axios.patch(`http://localhost:5000/api/projects/${projectId}`, { name: editProjectName }, config);
      setProject(res.data);
      setIsEditingProjectName(false);
    } catch (error) {
      console.error(error);
    }
  };

  const handleCreateTask = async (columnName, priority = 'medium') => {
    if (!newTaskTitle.trim()) return;
    try {
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      const res = await axios.post(`http://localhost:5000/api/boards/${board._id}/tasks`, {
        title: newTaskTitle,
        column: columnName,
        priority: priority
      }, config);
      setTasks([...tasks, res.data]);
      setNewTaskTitle('');
      setAddingToColumn(null);
    } catch (error) {
      console.error(error);
    }
  };

  const handleInviteMember = async (e) => {
    e.preventDefault();
    if (!inviteEmail) return;
    try {
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      await axios.post(`http://localhost:5000/api/projects/${projectId}/members`, { email: inviteEmail }, config);
      setInviteEmail('');
      setShowInviteModal(false);
      fetchProjectAndBoard(); // Refresh members
    } catch (error) {
      alert(error.response?.data?.message || 'Error adding member');
    }
  };

  const onDragEnd = async (event) => {
    const { active, over } = event;
    if (!over) return;

    const activeId = active.id;
    const overId = over.id;

    const activeTask = tasks.find(t => t._id === activeId);
    const overIsColumn = board.columns.find(c => c.name === overId);
    let newColumn = activeTask.column;

    if (overIsColumn) {
      newColumn = overId;
    } else {
      const overTask = tasks.find(t => t._id === overId);
      if (overTask) newColumn = overTask.column;
    }

    if (newColumn !== activeTask.column) {
      setTasks(tasks.map(t => t._id === activeId ? { ...t, column: newColumn } : t));
      try {
        const config = { headers: { Authorization: `Bearer ${user.token}` } };
        await axios.patch(`http://localhost:5000/api/tasks/${activeId}`, { column: newColumn }, config);
      } catch (error) {
        console.error(error);
      }
    }
  };

  if (loading) return <div className="text-center p-12">Loading project...</div>;
  if (!project || !board) return <div className="text-center p-12">Project not found.</div>;

  return (
    <div className="flex flex-col h-[85vh]">
      {/* Project Header */}
      <div className="flex justify-between items-center mb-6 glass p-4 rounded-2xl">
        <div className="flex items-center gap-4">
          <Link to="/dashboard" className="p-2 bg-white/5 rounded-full hover:bg-white/10 transition-colors">
            <ArrowLeft size={20} />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              {isEditingProjectName ? (
                <input 
                  autoFocus
                  type="text"
                  value={editProjectName}
                  onChange={(e) => setEditProjectName(e.target.value)}
                  onBlur={handleUpdateProjectName}
                  onKeyDown={(e) => e.key === 'Enter' && handleUpdateProjectName()}
                  className="text-2xl font-bold bg-black/10 dark:bg-white/10 border border-pink-500/50 rounded px-2 outline-none w-48 focus:ring-2 focus:ring-pink-500 text-[var(--text-color)]"
                />
              ) : (
                <>
                  <h2 className="text-2xl font-bold">{project.name}</h2>
                  <button 
                    onClick={() => { setIsEditingProjectName(true); setEditProjectName(project.name); }}
                    className="p-1.5 bg-white/10 hover:bg-pink-500 rounded-lg transition-colors text-[var(--text-color)]"
                    title="Rename Project"
                  >
                    <Edit2 size={16} />
                  </button>
                </>
              )}
            </div>
            <p className="opacity-70 text-sm flex items-center gap-2">
              <Users size={14} /> {project.members.length} member(s)
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {/* Members Avatars */}
          <div className="flex -space-x-2">
            {project.members && project.members.map((member, i) => (
              <div 
                key={member.user?._id || i} 
                className="w-10 h-10 rounded-full flex items-center justify-center text-xs font-bold text-white border-2 border-[var(--glass-bg)] shadow-sm"
                style={{ backgroundColor: ['#ec4899', '#6366f1', '#14b8a6', '#f59e0b'][i % 4] }}
                title={member.user?.name || 'Unknown User'}
              >
                {member.user?.name?.charAt(0).toUpperCase() || '?'}
              </div>
            ))}
          </div>
          <button 
            onClick={() => setShowInviteModal(true)}
            className="flex items-center gap-2 bg-white/5 hover:bg-white/10 px-4 py-2 rounded-xl text-sm font-medium transition-colors"
          >
            <UserPlus size={16} /> Invite
          </button>
        </div>
      </div>

      {/* Kanban Board */}
      <DndContext collisionDetection={closestCorners} onDragEnd={onDragEnd}>
        <div className="flex gap-6 overflow-x-auto pb-4 flex-1 items-start">
          {board.columns.map(column => (
            <div key={column.name} id={column.name} className="glass rounded-2xl p-4 min-w-[300px] w-[300px] flex flex-col max-h-full">
              <div className="flex justify-between items-center mb-4 px-2">
                <h3 className="font-bold text-lg">{column.name}</h3>
                <span className="bg-white/10 px-2 py-1 rounded text-xs opacity-70">
                  {tasks.filter(t => t.column === column.name).length}
                </span>
              </div>
              
              <div className="flex-1 overflow-y-auto space-y-3 min-h-[100px] pb-2">
                <SortableContext items={tasks.filter(t => t.column === column.name).map(t => t._id)} strategy={verticalListSortingStrategy}>
                  {tasks.filter(t => t.column === column.name).map(task => (
                    <TaskCard 
                      key={task._id} 
                      task={task} 
                      onClick={setSelectedTask} 
                      onUpdate={(updatedTask) => setTasks(tasks.map(t => t._id === updatedTask._id ? updatedTask : t))}
                    />
                  ))}
                </SortableContext>
                
                {addingToColumn === column.name ? (
                  <div className="bg-white/5 border border-pink-500/50 p-3 rounded-xl flex flex-col gap-3">
                    <input 
                      autoFocus
                      type="text"
                      value={newTaskTitle}
                      onChange={(e) => setNewTaskTitle(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleCreateTask(column.name, newTaskPriority)}
                      placeholder="Task title..."
                      className="w-full bg-transparent outline-none text-sm"
                    />
                    
                    <div>
                      <p className="text-[10px] opacity-70 mb-1 font-bold uppercase">Priority:</p>
                      <div className="flex gap-2">
                        <button 
                          onClick={() => setNewTaskPriority('low')}
                          className={`text-[10px] uppercase font-bold px-2 py-1 rounded-full transition-colors ${newTaskPriority === 'low' ? 'bg-green-500 text-white' : 'bg-green-500/20 text-green-500 hover:bg-green-500/40'}`}
                        >Low</button>
                        <button 
                          onClick={() => setNewTaskPriority('medium')}
                          className={`text-[10px] uppercase font-bold px-2 py-1 rounded-full transition-colors ${newTaskPriority === 'medium' ? 'bg-yellow-500 text-white' : 'bg-yellow-500/20 text-yellow-500 hover:bg-yellow-500/40'}`}
                        >Medium</button>
                        <button 
                          onClick={() => setNewTaskPriority('high')}
                          className={`text-[10px] uppercase font-bold px-2 py-1 rounded-full transition-colors ${newTaskPriority === 'high' ? 'bg-red-500 text-white' : 'bg-red-500/20 text-red-500 hover:bg-red-500/40'}`}
                        >High</button>
                      </div>
                    </div>

                    <div className="flex gap-2 mt-1">
                      <button onClick={() => handleCreateTask(column.name, newTaskPriority)} className="flex-1 bg-pink-500 text-white text-xs py-1.5 rounded-lg hover:bg-pink-600 transition-colors font-bold">Add Task</button>
                      <button onClick={() => setAddingToColumn(null)} className="flex-1 bg-white/5 text-xs py-1.5 rounded-lg opacity-70 hover:opacity-100 transition-colors">Cancel</button>
                    </div>
                  </div>
                ) : (
                  <button 
                    onClick={() => {
                      setAddingToColumn(column.name);
                      setNewTaskPriority('medium');
                    }}
                    className="w-full flex items-center gap-2 p-3 text-sm opacity-60 hover:opacity-100 hover:bg-white/5 rounded-xl transition-colors"
                  >
                    <Plus size={16} /> Add a task
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </DndContext>

      {/* Task Detail Modal */}
      {selectedTask && (
        <TaskModal 
          task={selectedTask} 
          projectMembers={project.members}
          onClose={() => setSelectedTask(null)}
          onUpdate={(updatedTask) => {
            setTasks(tasks.map(t => t._id === updatedTask._id ? updatedTask : t));
            setSelectedTask(updatedTask);
          }}
        />
      )}

      {/* Invite Member Modal */}
      {showInviteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowInviteModal(false)}></div>
          <div className="glass text-[var(--text-color)] p-8 rounded-3xl w-full max-w-md shadow-2xl relative z-10 border border-white/20">
            <h2 className="text-2xl font-bold mb-2">Team Roster</h2>
            <p className="opacity-70 text-sm mb-6">Manage who has access to this project.</p>
            
            <div className="mb-6 max-h-60 overflow-y-auto space-y-3 pr-2 custom-scrollbar">
              {project.members && project.members.map((member, i) => (
                <div key={member.user?._id || i} className="flex items-center justify-between bg-black/5 dark:bg-black/20 p-3 rounded-xl border border-black/10 dark:border-white/5">
                  <div className="flex items-center gap-3">
                    <div 
                      className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-white shadow-sm"
                      style={{ backgroundColor: ['#ec4899', '#6366f1', '#14b8a6', '#f59e0b'][i % 4] }}
                    >
                      {member.user?.name?.charAt(0).toUpperCase() || '?'}
                    </div>
                    <div>
                      <p className="font-bold text-sm leading-tight">{member.user?.name || 'Unknown'}</p>
                      <p className="text-xs opacity-60">{member.user?.email || 'No email'}</p>
                    </div>
                  </div>
                  <span className="text-[10px] uppercase font-bold px-2 py-1 bg-black/10 dark:bg-white/10 rounded-md">
                    {member.role}
                  </span>
                </div>
              ))}
            </div>

            <div className="border-t border-black/10 dark:border-white/10 pt-6">
              <h3 className="text-sm font-bold mb-3">Invite new member</h3>
              <form onSubmit={handleInviteMember} className="space-y-4">
                <input 
                  type="email"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  placeholder="Enter email address..."
                  className="w-full bg-black/5 dark:bg-black/20 border border-black/20 dark:border-white/20 rounded-xl px-4 py-3 outline-none focus:border-pink-500 text-sm"
                />
                <div className="flex justify-end gap-3">
                  <button type="button" onClick={() => setShowInviteModal(false)} className="px-4 py-2 opacity-70 hover:opacity-100 font-semibold text-sm transition-colors">Close</button>
                  <button type="submit" className="bg-pink-500 text-white px-6 py-2 rounded-xl font-bold hover:bg-pink-600 transition-colors shadow-lg shadow-pink-500/20">Invite</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
