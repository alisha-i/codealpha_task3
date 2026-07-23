import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { Plus, Layout, FolderKanban, Activity, CheckCircle, Edit2 } from 'lucide-react';
import axios from 'axios';

export default function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [newProjectName, setNewProjectName] = useState('');
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ activeProjects: 0, tasksDone: 0, activityRate: 'Low' });
  const [editingProjectId, setEditingProjectId] = useState(null);
  const [editProjectName, setEditProjectName] = useState('');

  useEffect(() => {
    if (user) {
      fetchProjects();
      fetchStats();
    }
  }, [user]);

  const fetchStats = async () => {
    try {
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      const res = await axios.get('http://localhost:5000/api/projects/stats/overview', config);
      setStats(res.data);
    } catch (error) {
      console.error(error);
    }
  };

  const fetchProjects = async () => {
    try {
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      const res = await axios.get('http://localhost:5000/api/projects', config);
      setProjects(res.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateProject = async (e) => {
    e.preventDefault();
    if (!newProjectName.trim() || !user) return;
    try {
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      await axios.post('http://localhost:5000/api/projects', { name: newProjectName }, config);
      setNewProjectName('');
      fetchProjects();
      fetchStats();
    } catch (error) {
      console.error(error);
    }
  };

  const handleUpdateProject = async (id) => {
    if (!editProjectName.trim()) {
      setEditingProjectId(null);
      return;
    }
    try {
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      await axios.patch(`http://localhost:5000/api/projects/${id}`, { name: editProjectName }, config);
      setEditingProjectId(null);
      fetchProjects();
    } catch (error) {
      console.error(error);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  if (!user) return <div className="text-center p-12">Please log in...</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Header section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight">Dashboard</h2>
          <p className="opacity-70 mt-1">Welcome back, <span className="text-pink-500 font-bold">{user.name}</span>. Here's what's happening.</p>
        </div>
        <button 
          onClick={handleLogout}
          className="glass px-6 py-2.5 rounded-xl text-sm font-bold hover:bg-red-500 hover:text-white hover:border-red-500 transition-all shadow-sm"
        >
          Log Out
        </button>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        <div className="glass p-6 rounded-3xl flex items-center gap-4">
          <div className="p-4 bg-pink-500/20 text-pink-500 rounded-2xl">
            <FolderKanban size={28} />
          </div>
          <div>
            <p className="text-sm opacity-70 font-bold uppercase tracking-wider">Active Projects</p>
            <p className="text-3xl font-black">{stats.activeProjects}</p>
          </div>
        </div>
        <div className="glass p-6 rounded-3xl flex items-center gap-4">
          <div className="p-4 bg-indigo-500/20 text-indigo-500 rounded-2xl">
            <Activity size={28} />
          </div>
          <div>
            <p className="text-sm opacity-70 font-bold uppercase tracking-wider">Recent Activity</p>
            <p className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">{stats.activityRate}</p>
          </div>
        </div>
        <div className="glass p-6 rounded-3xl flex items-center gap-4">
          <div className="p-4 bg-green-500/20 text-green-500 rounded-2xl">
            <CheckCircle size={28} />
          </div>
          <div>
            <p className="text-sm opacity-70 font-bold uppercase tracking-wider">Tasks Done</p>
            <p className="text-3xl font-black">{stats.tasksDone}</p>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="glass rounded-3xl p-8 min-h-[400px]">
        
        {/* Create Project Bar */}
        <div className="mb-10 pb-10 border-b border-black/5 dark:border-white/10">
          <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
            <Plus size={20} className="text-pink-500" /> Start a New Project
          </h3>
          <form onSubmit={handleCreateProject} className="flex flex-col sm:flex-row gap-3 max-w-2xl">
            <input 
              type="text" 
              value={newProjectName}
              onChange={(e) => setNewProjectName(e.target.value)}
              placeholder="Project Name..."
              className="flex-1 bg-black/5 dark:bg-white/10 border border-black/10 dark:border-white/30 shadow-inner dark:shadow-lg backdrop-blur-md rounded-xl px-4 py-3 outline-none focus:border-pink-500 focus:bg-black/10 dark:focus:bg-white/20 text-[var(--text-color)] placeholder:text-[var(--text-color)] placeholder:opacity-50 text-sm transition-all"
            />
            <button type="submit" className="bg-pink-500 text-white py-3 px-8 rounded-xl font-bold hover:bg-pink-600 transition-all active:scale-95 shadow-lg shadow-pink-500/30 flex items-center justify-center gap-2 whitespace-nowrap">
              Create Project
            </button>
          </form>
        </div>

        {/* Projects Grid */}
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-extrabold">Your Projects Workspace</h3>
          <span className="text-xs font-bold px-3 py-1 bg-black/5 dark:bg-white/10 rounded-full">{projects.length} Total</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {loading ? (
            <div className="md:col-span-3 flex flex-col items-center justify-center p-12 gap-4">
              <div className="animate-spin w-10 h-10 border-4 border-pink-500 border-t-transparent rounded-full"></div>
              <p className="font-bold opacity-70">Loading workspace...</p>
            </div>
          ) : projects.length === 0 ? (
            <div className="md:col-span-3 text-center border-2 border-dashed border-black/10 dark:border-white/20 rounded-3xl p-16">
              <div className="bg-black/5 dark:bg-white/10 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
                <FolderKanban size={40} className="text-pink-500" />
              </div>
              <h3 className="text-2xl font-bold mb-2">No projects yet</h3>
              <p className="opacity-70 max-w-sm mx-auto">Get started by creating your first project above to organize your team's work.</p>
            </div>
          ) : (
            projects.map(project => (
              <div key={project._id} className="glass rounded-2xl p-6 group hover:-translate-y-2 hover:shadow-xl hover:shadow-pink-500/10 transition-all relative overflow-hidden flex flex-col">
                <Link to={`/project/${project._id}`} className="absolute inset-0 z-0"></Link>
                <div className="absolute -right-10 -top-10 w-32 h-32 bg-pink-500/10 rounded-full blur-2xl group-hover:bg-pink-500/20 transition-colors pointer-events-none"></div>
                <div className="flex justify-between items-start mb-4 relative z-10">
                  <div className="bg-pink-500/10 border border-pink-500/20 text-pink-500 p-3 rounded-xl w-fit group-hover:scale-110 transition-transform shadow-sm pointer-events-none">
                    <Layout size={24} />
                  </div>
                  <button 
                    onClick={(e) => { e.preventDefault(); e.stopPropagation(); setEditingProjectId(project._id); setEditProjectName(project.name); }} 
                    className="p-2 bg-black/5 dark:bg-white/10 rounded-xl hover:bg-pink-500 hover:text-white transition-colors cursor-pointer"
                    title="Rename Project"
                  >
                    <Edit2 size={16} />
                  </button>
                </div>
                
                {editingProjectId === project._id ? (
                  <form 
                    onSubmit={(e) => { e.preventDefault(); handleUpdateProject(project._id); }} 
                    className="relative z-10"
                  >
                    <input 
                      autoFocus 
                      type="text" 
                      value={editProjectName} 
                      onChange={e => setEditProjectName(e.target.value)} 
                      onBlur={() => handleUpdateProject(project._id)} 
                      onKeyDown={e => e.key === 'Escape' && setEditingProjectId(null)}
                      className="w-full bg-black/10 dark:bg-white/10 border border-pink-500/50 rounded-lg p-1.5 mb-2 font-bold text-xl outline-none focus:ring-2 focus:ring-pink-500 text-[var(--text-color)]" 
                    />
                  </form>
                ) : (
                  <h3 className="text-xl font-bold mb-2 truncate pr-4 relative z-10 pointer-events-none">{project.name}</h3>
                )}
                
                <p className="opacity-70 text-sm mb-6 line-clamp-2 flex-1 relative z-10 pointer-events-none">A dedicated workspace for managing tasks, tracking progress, and team collaboration.</p>
                <div className="flex items-center justify-between border-t border-black/5 dark:border-white/10 pt-4 relative z-10 pointer-events-none">
                  <div className="flex -space-x-2">
                    {project.members && project.members.map((member, index) => (
                      <div 
                        key={member.user?._id || index} 
                        className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white border-2 border-[var(--glass-bg)] shadow-sm"
                        style={{ backgroundColor: ['#ec4899', '#6366f1', '#14b8a6', '#f59e0b'][index % 4] }}
                        title={member.user?.name || 'Unknown User'}
                      >
                        {member.user?.name?.charAt(0).toUpperCase() || '?'}
                      </div>
                    ))}
                  </div>
                  <span className="text-xs font-bold text-pink-500 opacity-0 group-hover:opacity-100 transition-opacity">Open &rarr;</span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
