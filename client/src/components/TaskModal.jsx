import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { X, MessageSquare, Send, Edit2 } from 'lucide-react';

export default function TaskModal({ task, onClose, projectMembers, onUpdate }) {
  const { user } = useAuth();
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [assigning, setAssigning] = useState(false);

  useEffect(() => {
    fetchComments();
  }, [task._id]);

  const fetchComments = async () => {
    try {
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      const res = await axios.get(`http://localhost:5000/api/tasks/${task._id}/comments`, config);
      setComments(res.data);
    } catch (error) {
      console.error(error);
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    try {
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      const res = await axios.post(`http://localhost:5000/api/tasks/${task._id}/comments`, { text: newComment }, config);
      setComments([...comments, res.data]);
      setNewComment('');
    } catch (error) {
      console.error(error);
    }
  };

  const toggleAssignee = async (memberUser) => {
    try {
      const isAssigned = task.assignees.find(a => a._id === memberUser._id);
      let newAssignees;
      if (isAssigned) {
        newAssignees = task.assignees.filter(a => a._id !== memberUser._id);
      } else {
        newAssignees = [...task.assignees, memberUser];
      }
      
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      const res = await axios.patch(`http://localhost:5000/api/tasks/${task._id}`, { assignees: newAssignees.map(a => a._id) }, config);
      onUpdate({ ...task, assignees: newAssignees });
    } catch (error) {
      console.error(error);
    }
  };

  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [editTitleValue, setEditTitleValue] = useState(task.title);

  const handleTitleSubmit = async () => {
    if (!editTitleValue.trim() || editTitleValue === task.title) {
      setIsEditingTitle(false);
      setEditTitleValue(task.title);
      return;
    }
    try {
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      await axios.patch(`http://localhost:5000/api/tasks/${task._id}`, { title: editTitleValue }, config);
      onUpdate({ ...task, title: editTitleValue });
      setIsEditingTitle(false);
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose}></div>
      <div className="bg-[#1e293b] w-full max-w-2xl rounded-2xl shadow-2xl relative z-10 overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="p-6 border-b border-white/10 flex justify-between items-start">
          <div className="flex-1 mr-4">
            <div className="flex items-center gap-3 mb-2">
              <div className="text-xs uppercase font-bold px-2 py-1 rounded bg-white/10 w-fit">{task.column}</div>
              <select 
                value={task.priority}
                onChange={async (e) => {
                  const newPriority = e.target.value;
                  try {
                    const config = { headers: { Authorization: `Bearer ${user.token}` } };
                    await axios.patch(`http://localhost:5000/api/tasks/${task._id}`, { priority: newPriority }, config);
                    onUpdate({ ...task, priority: newPriority });
                  } catch (error) {
                    console.error(error);
                  }
                }}
                className={`text-[10px] uppercase font-bold px-2 py-1 rounded-full outline-none appearance-none cursor-pointer ${
                  task.priority === 'high' ? 'bg-red-500/20 text-red-500' : 
                  task.priority === 'low' ? 'bg-green-500/20 text-green-500' : 
                  'bg-yellow-500/20 text-yellow-500'
                }`}
              >
                <option value="low" className="text-green-500 bg-[var(--bg-color)]">LOW</option>
                <option value="medium" className="text-yellow-500 bg-[var(--bg-color)]">MEDIUM</option>
                <option value="high" className="text-red-500 bg-[var(--bg-color)]">HIGH</option>
              </select>
            </div>
            
            {isEditingTitle ? (
              <input 
                autoFocus
                type="text"
                value={editTitleValue}
                onChange={(e) => setEditTitleValue(e.target.value)}
                onBlur={handleTitleSubmit}
                onKeyDown={(e) => e.key === 'Enter' && handleTitleSubmit()}
                className="w-full text-2xl font-bold bg-black/20 border border-pink-500/50 rounded-lg px-2 py-1 outline-none focus:border-pink-500 text-white"
              />
            ) : (
              <div className="flex items-center gap-2 group">
                <h2 
                  onClick={() => setIsEditingTitle(true)}
                  className="text-2xl font-bold cursor-pointer hover:bg-white/5 rounded-lg px-2 py-1 -ml-2 transition-colors border border-transparent hover:border-white/10"
                  title="Click to edit title"
                >
                  {task.title}
                </h2>
                <button 
                  onClick={() => setIsEditingTitle(true)}
                  className="p-1.5 bg-white/10 hover:bg-pink-500 rounded-lg transition-colors text-white flex-shrink-0"
                  title="Rename Task"
                >
                  <Edit2 size={16} />
                </button>
              </div>
            )}
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-colors flex-shrink-0">
            <X size={24} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-8">
          {/* Assignees Section */}
          <div>
            <h3 className="font-semibold mb-3 flex items-center gap-2">Assignees</h3>
            <div className="flex flex-wrap gap-2 items-center">
              {task.assignees?.map(assignee => (
                <div key={assignee?._id || Math.random()} className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-full pr-3 pl-1 py-1">
                  <div className="w-6 h-6 rounded-full bg-pink-500 flex items-center justify-center text-[10px] font-bold text-white">
                    {assignee?.name?.charAt(0).toUpperCase() || '?'}
                  </div>
                  <span className="text-sm">{assignee?.name || 'Unknown'}</span>
                </div>
              ))}
              
              <div className="relative">
                <button 
                  onClick={() => setAssigning(!assigning)}
                  className="w-8 h-8 rounded-full border-2 border-dashed border-white/30 flex items-center justify-center hover:border-pink-500 hover:text-pink-500 transition-colors"
                >
                  +
                </button>
                {assigning && (
                  <div className="absolute top-10 left-0 bg-[var(--bg-color)] border border-[var(--glass-border)] rounded-xl shadow-xl w-48 p-2 z-10">
                    <p className="text-xs font-bold opacity-50 px-2 py-1 mb-1">Select Members</p>
                    {projectMembers.map(member => {
                      const isAssigned = task.assignees?.find(a => a._id === member.user._id);
                      return (
                        <button 
                          key={member.user._id}
                          onClick={() => toggleAssignee(member.user)}
                          className={`w-full text-left px-3 py-2 rounded-lg text-sm flex justify-between items-center ${isAssigned ? 'bg-pink-500/20 text-pink-500' : 'hover:bg-white/5'}`}
                        >
                          {member.user.name}
                          {isAssigned && <span>✓</span>}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Comments Section */}
          <div>
            <h3 className="font-semibold mb-4 flex items-center gap-2 border-b border-white/10 pb-2">
              <MessageSquare size={18} /> Comments
            </h3>
            
            <div className="space-y-4 mb-4">
              {comments.length === 0 ? (
                <p className="text-sm opacity-50 italic">No comments yet. Start the conversation!</p>
              ) : (
                comments.map(comment => (
                  <div key={comment._id} className="flex gap-3">
                    <div className="w-8 h-8 rounded-full bg-indigo-500 shrink-0 flex items-center justify-center text-xs font-bold text-white">
                      {comment.author.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="bg-white/5 border border-white/10 p-3 rounded-2xl rounded-tl-none text-sm">
                      <p className="font-bold mb-1 opacity-80">{comment.author.name}</p>
                      <p>{comment.text}</p>
                    </div>
                  </div>
                ))
              )}
            </div>

            <form onSubmit={handleAddComment} className="flex gap-2">
              <input 
                type="text" 
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Write a comment..."
                className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-2 outline-none focus:border-pink-500 text-sm"
              />
              <button type="submit" disabled={!newComment.trim()} className="bg-pink-500 disabled:opacity-50 text-white p-2 px-4 rounded-xl hover:bg-pink-600 transition-colors flex items-center gap-2">
                <Send size={16} /> Send
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
