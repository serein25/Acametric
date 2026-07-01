import { useState, useMemo, useEffect } from 'react'
import { Login } from './components/Login' 
import { Upload, Calendar, AlertTriangle, CheckCircle2, LayoutDashboard, BarChart3, LogOut, Search, X, Loader2, Moon, Sun, Plus, Trash2 } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, PieChart, Pie, Cell } from 'recharts'
import { supabase } from './lib/supabase'
import type { Session } from '@supabase/supabase-js'

interface MoodleTask {
  id?: string;
  title: string;
  date: string; 
  rawDate: string; 
  discipline: string;
  completed: boolean;
  priority: 'high' | 'medium' | 'low';
  description?: string;
}

function App() {
  // 1. ESTADOS DE SESSÃO E TAREFAS
  const [session, setSession] = useState<Session | null>(null)
  const [tasks, setTasks] = useState<MoodleTask[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filterDiscipline, setFilterDiscipline] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [showAddTaskModal, setShowAddTaskModal] = useState(false);
  const [showEditTaskModal, setShowEditTaskModal] = useState(false);
  const [showSaveAnalysisModal, setShowSaveAnalysisModal] = useState(false);
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [timeRange, setTimeRange] = useState<'week' | 'month' | 'all'>('all');
  const [hideCompletedInCharts, setHideCompletedInCharts] = useState(false);
  const [analysisName, setAnalysisName] = useState('');
  const [currentView, setCurrentView] = useState<'main' | 'saved' | 'view'>('main');
  const [savedAnalyses, setSavedAnalyses] = useState<any[]>([]);
  const [viewingAnalysisId, setViewingAnalysisId] = useState<string | null>(null);
  const [viewingAnalysisTasks, setViewingAnalysisTasks] = useState<MoodleTask[]>([]);
  const [newTask, setNewTask] = useState({
    title: '',
    date: '',
    discipline: '',
    priority: 'medium' as 'high' | 'medium' | 'low',
    description: ''
  });

  // 2. MONITOR DE LOGIN (Roda assim que o site abre)
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session?.user) fetchTasksFromSupabase(session.user.id); // Busca ao carregar
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session?.user) fetchTasksFromSupabase(session.user.id); // Busca ao logar
    });

    return () => subscription.unsubscribe();
  }, []);

  // 3. LÓGICA DO BANCO DE DADOS
  const saveTasksToDatabase = async (parsedTasks: MoodleTask[]) => {
    if (!session?.user) return;

    // 1. Deleta as tarefas antigas para não duplicar
    const { error: deleteError } = await supabase
      .from('tasks')
      .delete()
      .eq('user_id', session.user.id);

    if (deleteError) {
      console.error('Erro ao limpar banco:', deleteError);
      return;
    }

    // 2. Insere as novas tarefas
    const { error: insertError } = await supabase
      .from('tasks')
      .insert(parsedTasks.map(t => ({
        user_id: session.user.id,
        title: t.title,
        due_date: t.rawDate,
        discipline: t.discipline,
        completed: t.completed,
        priority: t.priority,
        description: t.description
      })));

    if (insertError) {
      alert('Erro ao sincronizar com o banco.');
    } else {
      alert('Sincronizado com sucesso! (Dados antigos removidos)');
    }
  };

  const fetchTasksFromSupabase = async (userId: string) => {
    const { data, error } = await supabase
      .from('tasks')
      .select('*')
      .eq('user_id', userId)
      .order('due_date', { ascending: true });

    if (error) {
      console.error('Erro ao buscar tarefas:', error);
    } else if (data) {
      // Convertemos o formato do banco de volta para o formato da nossa interface
      const formattedTasks: MoodleTask[] = data.map(t => {
        const [year, month, day] = t.due_date.split('-');
        return {
          id: t.id,
          title: t.title,
          rawDate: t.due_date,
          date: `${day}/${month}/${year}`,
          discipline: t.discipline || 'Geral',
          completed: t.completed || false,
          priority: t.priority || 'medium',
          description: t.description
        };
      });
      setTasks(formattedTasks);
    }
  };

  // 4. LÓGICA DO PARSER ICS
  const handleFileUpload = async (file: File) => {
    if (!file) return;
    
    setLoading(true);
    setError(null);
    
    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const icsData = e.target?.result as string;
        
        // Call server API for parsing
        const response = await fetch('http://localhost:3001/api/parse-ics', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ icsData })
        });
        
        if (!response.ok) {
          throw new Error('Failed to parse ICS file');
        }
        
        const result = await response.json();
        
        // Convert server response to our format
        const parsed: MoodleTask[] = result.tasks.map((t: any) => {
          const dueDate = new Date(t.dueDate);
          const year = dueDate.getFullYear();
          const month = String(dueDate.getMonth() + 1).padStart(2, '0');
          const day = String(dueDate.getDate()).padStart(2, '0');
          
          return {
            title: t.title,
            date: `${day}/${month}/${year}`,
            rawDate: `${year}-${month}-${day}`,
            discipline: t.category,
            completed: false,
            priority: 'medium',
            description: t.description
          };
        });
        
        parsed.sort((a, b) => a.rawDate.localeCompare(b.rawDate));
        
        // Merge with existing tasks, avoiding duplicates
        const mergedTasks = [...tasks];
        parsed.forEach(newTask => {
          const exists = mergedTasks.some(
            existing => existing.title === newTask.title && 
                       existing.rawDate === newTask.rawDate &&
                       existing.discipline === newTask.discipline
          );
          if (!exists) {
            mergedTasks.push(newTask);
          }
        });
        
        mergedTasks.sort((a, b) => a.rawDate.localeCompare(b.rawDate));
        setTasks(mergedTasks);
        saveTasksToDatabase(mergedTasks);
      } catch (err) {
        setError('Erro ao processar arquivo ICS. Verifique se o servidor está rodando.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    reader.readAsText(file);
  };

  const handleFileInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) handleFileUpload(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.name.endsWith('.ics')) {
      handleFileUpload(file);
    } else {
      setError('Por favor, arraste um arquivo .ics válido.');
    }
  };

  // Helper function to filter tasks by time range
  const filterTasksByTimeRange = (tasksToFilter: MoodleTask[]): MoodleTask[] => {
    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth();
    
    if (timeRange === 'all') {
      return tasksToFilter;
    }
    
    if (timeRange === 'month') {
      return tasksToFilter.filter(task => {
        const taskDate = new Date(task.rawDate);
        return taskDate.getFullYear() === currentYear && taskDate.getMonth() === currentMonth;
      });
    }
    
    if (timeRange === 'week') {
      // Get current week (Sunday to Saturday)
      const dayOfWeek = now.getDay();
      const diff = now.getDate() - dayOfWeek;
      const sunday = new Date(now);
      sunday.setDate(diff);
      sunday.setHours(0, 0, 0, 0);
      const saturday = new Date(sunday);
      saturday.setDate(sunday.getDate() + 6);
      saturday.setHours(23, 59, 59, 999);
      
      return tasksToFilter.filter(task => {
        const taskDate = new Date(task.rawDate);
        return taskDate >= sunday && taskDate <= saturday;
      });
    }
    
    return tasksToFilter;
  };

  // 5. PREPARAÇÃO DOS DADOS DO GRÁFICO
  const chartData = useMemo(() => {
    const timeFilteredTasks = filterTasksByTimeRange(tasks);
    const tasksToShow = hideCompletedInCharts ? timeFilteredTasks.filter(t => !t.completed) : timeFilteredTasks;
    
    const groups: Record<string, any> = {};
    tasksToShow.forEach(t => {
      if (!groups[t.date]) groups[t.date] = { date: t.date };
      groups[t.date][t.discipline] = (groups[t.date][t.discipline] || 0) + 1;
    });
    return Object.values(groups)
      .sort((a: any, b: any) => a.date.split('/').reverse().join('').localeCompare(b.date.split('/').reverse().join('')))
      .slice(0, 10);
  }, [tasks, timeRange, hideCompletedInCharts]);

  // Filtered tasks
  const filteredTasks = useMemo(() => {
    return tasks.filter(task => {
      const matchesDiscipline = filterDiscipline === 'all' || task.discipline === filterDiscipline;
      const matchesStatus = filterStatus === 'all' || 
        (filterStatus === 'completed' && task.completed) ||
        (filterStatus === 'pending' && !task.completed);
      const matchesSearch = searchQuery === '' || 
        task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        task.discipline.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesDiscipline && matchesStatus && matchesSearch;
    });
  }, [tasks, filterDiscipline, filterStatus, searchQuery]);

  const toggleTaskCompletion = async (taskId: string) => {
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;

    const updatedTasks = tasks.map(t => 
      t.id === taskId ? { ...t, completed: !t.completed } : t
    );
    setTasks(updatedTasks);

    // Update in database
    const { error } = await supabase
      .from('tasks')
      .update({ completed: !task.completed })
      .eq('id', taskId);

    if (error) {
      console.error('Error updating task:', error);
      // Revert on error
      setTasks(tasks);
    }
  };

  const updateTaskPriority = async (taskId: string, priority: 'high' | 'medium' | 'low') => {
    const updatedTasks = tasks.map(t => 
      t.id === taskId ? { ...t, priority } : t
    );
    setTasks(updatedTasks);

    // Update in database
    const { error } = await supabase
      .from('tasks')
      .update({ priority })
      .eq('id', taskId);

    if (error) {
      console.error('Error updating task priority:', error);
    }
  };

  const addManualTask = async () => {
    if (!session?.user || !newTask.title || !newTask.date) {
      alert('Por favor, preencha título e data.');
      return;
    }

    const [year, month, day] = newTask.date.split('-');
    const formattedTask: MoodleTask = {
      title: newTask.title,
      date: `${day}/${month}/${year}`,
      rawDate: newTask.date,
      discipline: newTask.discipline || 'Geral',
      completed: false,
      priority: newTask.priority,
      description: newTask.description
    };

    const { data, error } = await supabase
      .from('tasks')
      .insert({
        user_id: session.user.id,
        title: formattedTask.title,
        due_date: formattedTask.rawDate,
        discipline: formattedTask.discipline,
        completed: formattedTask.completed,
        priority: formattedTask.priority,
        description: formattedTask.description
      })
      .select()
      .single();

    if (error) {
      console.error('Error adding task:', error);
      alert('Erro ao adicionar tarefa.');
    } else {
      const taskWithId: MoodleTask = { ...formattedTask, id: data.id };
      setTasks([...tasks, taskWithId].sort((a, b) => a.rawDate.localeCompare(b.rawDate)));
      setShowAddTaskModal(false);
      setNewTask({ title: '', date: '', discipline: '', priority: 'medium', description: '' });
    }
  };

  const openEditModal = (task: MoodleTask) => {
    setEditingTaskId(task.id || null);
    setNewTask({
      title: task.title,
      date: task.rawDate,
      discipline: task.discipline,
      priority: task.priority,
      description: task.description || ''
    });
    setShowEditTaskModal(true);
  };

  const updateTask = async () => {
    if (!editingTaskId || !newTask.title || !newTask.date) {
      alert('Por favor, preencha título e data.');
      return;
    }

    const [year, month, day] = newTask.date.split('-');
    const formattedTask: MoodleTask = {
      title: newTask.title,
      date: `${day}/${month}/${year}`,
      rawDate: newTask.date,
      discipline: newTask.discipline || 'Geral',
      completed: false,
      priority: newTask.priority,
      description: newTask.description
    };

    const { error } = await supabase
      .from('tasks')
      .update({
        title: formattedTask.title,
        due_date: formattedTask.rawDate,
        discipline: formattedTask.discipline,
        priority: formattedTask.priority,
        description: formattedTask.description
      })
      .eq('id', editingTaskId);

    if (error) {
      console.error('Error updating task:', error);
      alert('Erro ao atualizar tarefa.');
    } else {
      const updatedTasks = tasks.map(t =>
        t.id === editingTaskId
          ? { ...formattedTask, id: editingTaskId, completed: t.completed }
          : t
      ).sort((a, b) => a.rawDate.localeCompare(b.rawDate));
      setTasks(updatedTasks);
      setShowEditTaskModal(false);
      setEditingTaskId(null);
      setNewTask({ title: '', date: '', discipline: '', priority: 'medium', description: '' });
    }
  };

  const deleteTask = async (taskId: string) => {
    if (!confirm('Tem certeza que deseja excluir esta tarefa?')) {
      return;
    }

    const { error } = await supabase
      .from('tasks')
      .delete()
      .eq('id', taskId);

    if (error) {
      console.error('Error deleting task:', error);
      alert('Erro ao excluir tarefa.');
    } else {
      const updatedTasks = tasks.filter(t => t.id !== taskId);
      setTasks(updatedTasks);
    }
  };

  const saveAnalysis = async () => {
    if (!session?.user || !analysisName || tasks.length === 0) {
      alert('Por favor, insira um nome e adicione tarefas antes de salvar.');
      return;
    }

    setLoading(true);
    try {
      // Create the analysis record
      const completedCount = tasks.filter(t => t.completed).length;
      const { data: analysisData, error: analysisError } = await supabase
        .from('analyses')
        .insert({
          user_id: session.user.id,
          name: analysisName,
          task_count: tasks.length,
          completed_count: completedCount
        })
        .select()
        .single();

      if (analysisError) throw analysisError;

      // Link all tasks to this analysis
      const taskLinks = tasks.filter(t => t.id).map(t => ({
        analysis_id: analysisData.id,
        task_id: t.id
      }));

      if (taskLinks.length > 0) {
        const { error: linkError } = await supabase
          .from('analysis_tasks')
          .insert(taskLinks);

        if (linkError) throw linkError;
      }

      setShowSaveAnalysisModal(false);
      setAnalysisName('');
      alert('Análise salva com sucesso!');
    } catch (err) {
      console.error('Error saving analysis:', err);
      alert('Erro ao salvar análise.');
    } finally {
      setLoading(false);
    }
  };

  const fetchSavedAnalyses = async () => {
    if (!session?.user) return;

    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('analyses')
        .select('*')
        .eq('user_id', session.user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setSavedAnalyses(data || []);
    } catch (err) {
      console.error('Error fetching analyses:', err);
      alert('Erro ao buscar análises salvas.');
    } finally {
      setLoading(false);
    }
  };

  const viewAnalysis = async (analysisId: string) => {
    if (!session?.user) return;

    setLoading(true);
    try {
      // Get the analysis
      const { data: analysisData, error: analysisError } = await supabase
        .from('analyses')
        .select('*')
        .eq('id', analysisId)
        .single();

      if (analysisError) throw analysisError;

      // Get the task IDs for this analysis
      const { data: taskLinks, error: linkError } = await supabase
        .from('analysis_tasks')
        .select('task_id')
        .eq('analysis_id', analysisId);

      if (linkError) throw linkError;

      // Get the actual tasks
      const taskIds = taskLinks?.map(link => link.task_id) || [];
      const { data: tasksData, error: tasksError } = await supabase
        .from('tasks')
        .select('*')
        .in('id', taskIds);

      if (tasksError) throw tasksError;

      // Format tasks
      const formattedTasks: MoodleTask[] = (tasksData || []).map(t => {
        const [year, month, day] = t.due_date.split('-');
        return {
          id: t.id,
          title: t.title,
          rawDate: t.due_date,
          date: `${day}/${month}/${year}`,
          discipline: t.discipline || 'Geral',
          completed: t.completed || false,
          priority: t.priority || 'medium',
          description: t.description
        };
      });

      setViewingAnalysisId(analysisId);
      setViewingAnalysisTasks(formattedTasks);
      setCurrentView('view');
    } catch (err) {
      console.error('Error viewing analysis:', err);
      alert('Erro ao carregar análise.');
    } finally {
      setLoading(false);
    }
  };

  const cloneAnalysis = async (analysisId: string) => {
    if (!session?.user) return;

    // Check if there are tasks in main page
    if (tasks.length > 0) {
      const shouldSave = confirm(
        'Você tem tarefas na página principal. Deseja salvá-las antes de clonar esta análise? ' +
        '(Clique em OK para salvar, Cancelar para limpar e clonar)'
      );

      if (shouldSave) {
        setShowSaveAnalysisModal(true);
        return;
      } else {
        // Clear current tasks
        await supabase.from('tasks').delete().eq('user_id', session.user.id);
        setTasks([]);
      }
    }

    setLoading(true);
    try {
      // Get the task IDs for this analysis
      const { data: taskLinks, error: linkError } = await supabase
        .from('analysis_tasks')
        .select('task_id')
        .eq('analysis_id', analysisId);

      if (linkError) throw linkError;

      // Get the actual tasks
      const taskIds = taskLinks?.map(link => link.task_id) || [];
      const { data: tasksData, error: tasksError } = await supabase
        .from('tasks')
        .select('*')
        .in('id', taskIds);

      if (tasksError) throw tasksError;

      // Clone tasks to current user's tasks
      const newTasks = (tasksData || []).map(t => ({
        user_id: session.user.id,
        title: t.title,
        due_date: t.due_date,
        discipline: t.discipline,
        completed: t.completed,
        priority: t.priority,
        description: t.description
      }));

      if (newTasks.length > 0) {
        const { error: insertError } = await supabase
          .from('tasks')
          .insert(newTasks);

        if (insertError) throw insertError;

        // Refresh tasks from database
        await fetchTasksFromSupabase(session.user.id);
      }

      setCurrentView('main');
      alert('Análise clonada com sucesso!');
    } catch (err) {
      console.error('Error cloning analysis:', err);
      alert('Erro ao clonar análise.');
    } finally {
      setLoading(false);
    }
  };

  const deleteAnalysis = async (analysisId: string) => {
    if (!confirm('Tem certeza que deseja excluir esta análise? Esta ação não pode ser desfeita.')) {
      return;
    }

    try {
      const { error } = await supabase
        .from('analyses')
        .delete()
        .eq('id', analysisId);

      if (error) throw error;

      // Refresh the list
      await fetchSavedAnalyses();
      alert('Análise excluída com sucesso!');
    } catch (err) {
      console.error('Error deleting analysis:', err);
      alert('Erro ao excluir análise.');
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-700';
      case 'medium': return 'bg-yellow-100 text-yellow-700';
      case 'low': return 'bg-green-100 text-green-700';
      default: return 'bg-slate-100 text-slate-700';
    }
  };


  const disciplines = useMemo(() => Array.from(new Set(tasks.map(t => t.discipline))), [tasks]);

  const getDiscColor = (name: string) => {
    const colors = ['#2563eb', '#7c3aed', '#db2777', '#ea580c', '#16a34a', '#0891b2'];
    let hash = 0;
    for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
    return colors[Math.abs(hash) % colors.length];
  };

  // Lógica para detectar estresse baseada no período de tempo
  const isStressed = useMemo(() => {
    const timeFilteredTasks = filterTasksByTimeRange(tasks);
    const tasksToShow = hideCompletedInCharts ? timeFilteredTasks.filter(t => !t.completed) : timeFilteredTasks;
    
    if (timeRange === 'week') {
      // Mais de 14 tarefas na semana = carga alta
      return tasksToShow.length > 14;
    }
    
    if (timeRange === 'month') {
      // Mais de 60 tarefas no mês = carga alta
      return tasksToShow.length > 60;
    }
    
    if (timeRange === 'all') {
      // Para "Todas", verificar se há dias com mais de 3 tarefas
      const tasksByDate: Record<string, number> = {};
      tasksToShow.forEach(t => {
        tasksByDate[t.date] = (tasksByDate[t.date] || 0) + 1;
      });
      return Object.values(tasksByDate).some(count => count > 3);
    }
    
    return false;
  }, [tasks, timeRange, hideCompletedInCharts]);

  // Get chart title based on time range
  const getChartTitle = () => {
    switch (timeRange) {
      case 'week': return 'Carga Semanal';
      case 'month': return 'Carga Mensal';
      case 'all': return 'Carga Total';
      default: return 'Carga Semanal';
    }
  };

  // Progress stats
  const completedTasks = tasks.filter(t => t.completed).length;
  const progressPercentage = tasks.length > 0 ? Math.round((completedTasks / tasks.length) * 100) : 0;

  // Discipline breakdown for pie chart
  const disciplineData = useMemo(() => {
    const timeFilteredTasks = filterTasksByTimeRange(tasks);
    const tasksToShow = hideCompletedInCharts ? timeFilteredTasks.filter(t => !t.completed) : timeFilteredTasks;
    
    const counts: Record<string, number> = {};
    tasksToShow.forEach(t => {
      counts[t.discipline] = (counts[t.discipline] || 0) + 1;
    });
    return Object.entries(counts).map(([name, value]) => ({
      name,
      value,
      color: getDiscColor(name)
    }));
  }, [tasks, timeRange, hideCompletedInCharts]);

  // --- RENDERIZAÇÃO ---

  // SE NÃO TIVER LOGADO, MOSTRA LOGIN
  if (!session) {
    return <Login />
  }

  // SE ESTIVER LOGADO, MOSTRA O DASHBOARD
  return (
    <div className={`min-h-screen font-sans pb-20 transition-colors ${darkMode ? 'bg-slate-900 text-slate-100' : 'bg-slate-50 text-slate-900'}`}>
      <nav className={`border-b px-6 py-4 mb-8 transition-colors ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
        <div className="max-w-5xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-2">
            <LayoutDashboard className="text-blue-600" size={28} />
            <h1 className="text-xl font-bold tracking-tight">AcaMetric</h1>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={() => { setCurrentView('main'); if (currentView === 'saved') fetchTasksFromSupabase(session.user.id); }}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${currentView === 'main' ? 'bg-blue-600 text-white' : darkMode ? 'bg-slate-700 text-slate-300 hover:bg-slate-600' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
            >
              Principal
            </button>
            <button
              onClick={() => { setCurrentView('saved'); fetchSavedAnalyses(); }}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${currentView === 'saved' ? 'bg-blue-600 text-white' : darkMode ? 'bg-slate-700 text-slate-300 hover:bg-slate-600' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
            >
              Análises Salvas
            </button>
            <button
              onClick={() => setDarkMode(!darkMode)}
              className={`p-2 rounded-lg transition-colors ${darkMode ? 'bg-slate-700 text-yellow-400 hover:bg-slate-600' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
            >
              {darkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            <span className={`text-xs hidden sm:block ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>{session.user.email}</span>
            <button onClick={() => supabase.auth.signOut()} className="text-sm font-bold text-red-500 hover:bg-red-50 px-3 py-2 rounded-lg">Sair</button>
          </div>
        </div>
      </nav>

      <main className="max-w-5xl mx-auto px-6">
        {loading && (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="animate-spin text-blue-600 mb-4" size={48} />
            <p className={darkMode ? 'text-slate-400' : 'text-slate-600'}>Carregando...</p>
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        {currentView === 'saved' && (
          <div className="space-y-6">
            <h2 className={`text-3xl font-extrabold ${darkMode ? 'text-slate-100' : 'text-slate-900'}`}>Análises Salvas</h2>
            {savedAnalyses.length === 0 ? (
              <div className={`text-center py-12 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                <p>Nenhuma análise salva ainda.</p>
                <button
                  onClick={() => setCurrentView('main')}
                  className="mt-4 text-blue-600 hover:underline"
                >
                  Ir para página principal para criar uma análise
                </button>
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {savedAnalyses.map((analysis) => (
                  <div key={analysis.id} className={`p-6 rounded-xl border shadow-sm hover:shadow-md transition-shadow ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
                    <div className="flex justify-between items-start mb-4">
                      <h3 className={`font-bold text-lg ${darkMode ? 'text-slate-100' : 'text-slate-900'}`}>{analysis.name}</h3>
                      <button
                        onClick={() => deleteAnalysis(analysis.id)}
                        className={`p-1 rounded-lg ${darkMode ? 'hover:bg-slate-700 text-slate-400' : 'hover:bg-slate-100 text-slate-400'}`}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                    <div className="space-y-2 text-sm">
                      <p className={darkMode ? 'text-slate-400' : 'text-slate-600'}>
                        <strong>Total de tarefas:</strong> {analysis.task_count}
                      </p>
                      <p className={darkMode ? 'text-slate-400' : 'text-slate-600'}>
                        <strong>Concluídas:</strong> {analysis.completed_count}
                      </p>
                      <p className={darkMode ? 'text-slate-400' : 'text-slate-600'}>
                        <strong>Criada em:</strong> {new Date(analysis.created_at).toLocaleDateString('pt-BR')}
                      </p>
                    </div>
                    <div className="flex gap-2 mt-4">
                      <button
                        onClick={() => viewAnalysis(analysis.id)}
                        className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg transition-colors text-sm"
                      >
                        Ver
                      </button>
                      <button
                        onClick={() => cloneAnalysis(analysis.id)}
                        className="flex-1 px-4 py-2 bg-green-600 hover:bg-green-700 text-white font-bold rounded-lg transition-colors text-sm"
                      >
                        Clonar
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {currentView === 'view' && (
          <div className="space-y-6">
            <button
              onClick={() => setCurrentView('saved')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${darkMode ? 'bg-slate-700 text-slate-300 hover:bg-slate-600' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
            >
              ← Voltar para Análises Salvas
            </button>
            <h2 className={`text-3xl font-extrabold ${darkMode ? 'text-slate-100' : 'text-slate-900'}`}>Visualização de Análise (Somente Leitura)</h2>
            <div className={`p-4 rounded-lg ${darkMode ? 'bg-slate-800' : 'bg-slate-50'}`}>
              <p className={`text-sm ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                Esta é uma visualização somente leitura de uma análise salva. Para editar, clone esta análise para a página principal.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
              <div className={`p-6 rounded-2xl border shadow-sm ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
                <p className={`text-sm font-medium ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>Total de Tarefas</p>
                <h3 className={`text-3xl font-bold ${darkMode ? 'text-slate-100' : 'text-slate-900'}`}>{viewingAnalysisTasks.length}</h3>
              </div>
              <div className={`p-6 rounded-2xl border shadow-sm ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
                <p className={`text-sm font-medium ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>Disciplinas Ativas</p>
                <h3 className="text-3xl font-bold text-blue-600">{Array.from(new Set(viewingAnalysisTasks.map(t => t.discipline))).length}</h3>
              </div>
              <div className={`p-6 rounded-2xl border shadow-sm ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
                <p className={`text-sm font-medium ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>Progresso</p>
                <h3 className="text-3xl font-bold text-green-600">{viewingAnalysisTasks.length > 0 ? Math.round((viewingAnalysisTasks.filter(t => t.completed).length / viewingAnalysisTasks.length) * 100) : 0}%</h3>
                <p className={`text-xs mt-1 ${darkMode ? 'text-slate-500' : 'text-slate-400'}`}>{viewingAnalysisTasks.filter(t => t.completed).length} de {viewingAnalysisTasks.length} concluídas</p>
              </div>
              <div className={`p-6 rounded-2xl border shadow-sm ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
                <p className={`text-sm font-medium ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>Status</p>
                <h3 className="text-xl font-bold text-slate-600">Visualização</h3>
              </div>
            </div>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {viewingAnalysisTasks.map((task) => (
                <div key={task.id} className={`p-5 rounded-xl border shadow-sm ${task.completed ? 'border-slate-200 bg-slate-50 opacity-60' : darkMode ? 'border-slate-700 bg-slate-800' : 'border-slate-200 bg-white'}`}>
                  <div className="flex justify-between items-start mb-3">
                    <span className={`text-[10px] uppercase font-bold px-2 py-1 rounded ${task.completed ? 'bg-slate-200 text-slate-500' : 'bg-blue-50 text-blue-600'}`}>{task.discipline}</span>
                    <span className={`text-[10px] uppercase font-bold px-2 py-1 rounded ${getPriorityColor(task.priority)}`}>{task.priority}</span>
                  </div>
                  <h4 className={`font-bold my-3 line-clamp-2 ${task.completed ? 'text-slate-400 line-through' : darkMode ? 'text-slate-200' : 'text-slate-800'}`}>{task.title}</h4>
                  <div className={`flex items-center gap-2 text-sm ${task.completed ? 'text-slate-400' : darkMode ? 'text-slate-400' : 'text-slate-500'}`}><Calendar size={14} /><span>{task.date}</span></div>
                  {task.description && <p className={`text-xs mt-2 line-clamp-2 ${task.completed ? 'text-slate-400' : darkMode ? 'text-slate-500' : 'text-slate-400'}`}>{task.description}</p>}
                </div>
              ))}
            </div>
          </div>
        )}

        {currentView === 'main' && (
          <>
            <div className="mb-8">
              <h2 className={`text-3xl font-extrabold ${darkMode ? 'text-slate-100' : 'text-slate-900'}`}>Análise de Carga 🚀</h2>
              <p className={darkMode ? 'text-slate-400' : 'text-slate-500'}>Visualize seus picos de atividades e organize sua semana.</p>
            </div>

            {tasks.length === 0 ? (
          <div 
            className={`p-12 rounded-2xl shadow-sm border-2 border-dashed text-center transition-all ${isDragging ? 'border-blue-500 bg-blue-50' : darkMode ? 'border-slate-700 bg-slate-800' : 'border-slate-300 bg-white'}`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            <Upload className={`mx-auto mb-4 ${isDragging ? 'text-blue-500' : darkMode ? 'text-slate-600' : 'text-slate-300'}`} size={48} />
            <h3 className={`text-lg font-bold mb-2 ${darkMode ? 'text-slate-300' : 'text-slate-700'}`}>Comece importando seu Moodle</h3>
            <p className={`text-sm mb-4 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>Arraste seu arquivo .ics aqui ou clique para selecionar</p>
            <input type="file" accept=".ics" onChange={handleFileInputChange} className="mt-4 text-sm file:bg-blue-600 file:text-white file:rounded-full file:border-0 file:px-6 file:py-2 cursor-pointer" disabled={loading} />
            {loading && <p className={`mt-4 text-sm flex items-center justify-center gap-2 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}><Loader2 className="animate-spin" size={16} /> Processando arquivo...</p>}
            {error && <p className="mt-4 text-sm text-red-500">{error}</p>}
            <div className="mt-6 pt-6 border-t border-slate-200 dark:border-slate-700">
              <p className={`text-sm mb-3 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>Ou adicione tarefas manualmente:</p>
              <button
                onClick={() => setShowAddTaskModal(true)}
                className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg transition-colors flex items-center gap-2 mx-auto"
              >
                <Plus size={18} /> Adicionar Tarefa Manual
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Grid de Resumo de Carga */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            <div className={`p-6 rounded-2xl border shadow-sm ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
              <p className={`text-sm font-medium ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>Total de Tarefas</p>
              <h3 className={`text-3xl font-bold ${darkMode ? 'text-slate-100' : 'text-slate-900'}`}>{tasks.length}</h3>
            </div>
            
            <div className={`p-6 rounded-2xl border shadow-sm ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
              <p className={`text-sm font-medium ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>Disciplinas Ativas</p>
              <h3 className="text-3xl font-bold text-blue-600">{disciplines.length}</h3>
            </div>

            <div className={`p-6 rounded-2xl border shadow-sm ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
              <p className={`text-sm font-medium ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>Progresso</p>
              <h3 className="text-3xl font-bold text-green-600">{progressPercentage}%</h3>
              <p className={`text-xs mt-1 ${darkMode ? 'text-slate-500' : 'text-slate-400'}`}>{completedTasks} de {tasks.length} concluídas</p>
            </div>

            <div className={`p-6 rounded-2xl border shadow-sm ${isStressed ? 'bg-red-50 border-red-200' : darkMode ? 'bg-green-50/20 border-green-700' : 'bg-green-50 border-green-200'}`}>
              <p className={`${isStressed ? 'text-red-600' : darkMode ? 'text-green-400' : 'text-green-600'} text-sm font-medium`}>
                Status de Saúde Mental
              </p>
              <h3 className={`text-xl font-bold ${isStressed ? 'text-red-700' : darkMode ? 'text-green-300' : 'text-green-700'}`}>
                {isStressed ? 'Atenção: Carga Crítica' : 'Carga Controlada'}
              </h3>
            </div>
          </div>

          {/* Filters and Search */}
          <div className={`p-4 rounded-2xl border shadow-sm ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
            <div className="flex flex-col gap-4">
              {/* Time range tabs */}
              <div className="flex gap-2">
                <button
                  onClick={() => setTimeRange('week')}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${timeRange === 'week' ? 'bg-blue-600 text-white' : darkMode ? 'bg-slate-700 text-slate-300 hover:bg-slate-600' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                >
                  Esta Semana
                </button>
                <button
                  onClick={() => setTimeRange('month')}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${timeRange === 'month' ? 'bg-blue-600 text-white' : darkMode ? 'bg-slate-700 text-slate-300 hover:bg-slate-600' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                >
                  Este Mês
                </button>
                <button
                  onClick={() => setTimeRange('all')}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${timeRange === 'all' ? 'bg-blue-600 text-white' : darkMode ? 'bg-slate-700 text-slate-300 hover:bg-slate-600' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                >
                  Todas
                </button>
                <button
                  onClick={() => setHideCompletedInCharts(!hideCompletedInCharts)}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ml-auto ${hideCompletedInCharts ? 'bg-orange-600 text-white' : darkMode ? 'bg-slate-700 text-slate-300 hover:bg-slate-600' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                >
                  {hideCompletedInCharts ? 'Mostrar Concluídas' : 'Ocultar Concluídas'}
                </button>
              </div>

              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1 relative">
                  <Search className={`absolute left-3 top-3 ${darkMode ? 'text-slate-500' : 'text-slate-400'}`} size={18} />
                  <input
                    type="text"
                    placeholder="Buscar tarefas..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className={`w-full pl-10 pr-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all ${darkMode ? 'bg-slate-700 border-slate-600 text-slate-100' : 'bg-slate-50 border-slate-200'}`}
                  />
                  {searchQuery && (
                    <button onClick={() => setSearchQuery('')} className={`absolute right-3 top-3 ${darkMode ? 'text-slate-500 hover:text-slate-300' : 'text-slate-400 hover:text-slate-600'}`}>
                      <X size={18} />
                    </button>
                  )}
                </div>
                
                <div className="flex gap-2">
                  <select
                    value={filterDiscipline}
                    onChange={(e) => setFilterDiscipline(e.target.value)}
                    className={`px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all ${darkMode ? 'bg-slate-700 border-slate-600 text-slate-100' : 'bg-slate-50 border-slate-200'}`}
                  >
                    <option value="all">Todas Disciplinas</option>
                    {disciplines.map(d => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                  
                  <select
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                    className={`px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all ${darkMode ? 'bg-slate-700 border-slate-600 text-slate-100' : 'bg-slate-50 border-slate-200'}`}
                  >
                    <option value="all">Todos Status</option>
                    <option value="pending">Pendentes</option>
                    <option value="completed">Concluídas</option>
                  </select>

                  <button
                    onClick={() => setShowAddTaskModal(true)}
                    className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg transition-colors flex items-center gap-2"
                  >
                    <Plus size={18} /> Adicionar Tarefa
                  </button>
                  <button
                    onClick={() => document.getElementById('ics-file-input')?.click()}
                    className="px-4 py-2.5 bg-green-600 hover:bg-green-700 text-white font-bold rounded-lg transition-colors flex items-center gap-2"
                  >
                    <Upload size={18} /> Importar ICS
                  </button>
                  <button
                    onClick={() => setShowSaveAnalysisModal(true)}
                    className="px-4 py-2.5 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-lg transition-colors flex items-center gap-2"
                  >
                    <Plus size={18} /> Salvar Análise
                  </button>
                  <input
                    id="ics-file-input"
                    type="file"
                    accept=".ics"
                    onChange={handleFileInputChange}
                    className="hidden"
                    disabled={loading}
                  />
                </div>
              </div>
            </div>
          </div>

            {/* GRÁFICOS */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* GRÁFICO COM ALERTA DE ESTRESSE */}
              <div className={`p-6 rounded-2xl shadow-sm border transition-all duration-500 ${isStressed ? 'border-red-400 bg-red-50/30' : darkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
                <div className="flex justify-between items-start mb-6">
                  <div className="flex items-center gap-2">
                    <BarChart3 className={isStressed ? 'text-red-600' : 'text-blue-600'} size={20} />
                    <h3 className={`font-bold ${darkMode ? 'text-slate-200' : 'text-slate-800'}`}>{getChartTitle()}</h3>
                  </div>
                  {isStressed && (
                    <div className="flex items-center gap-1 bg-red-100 text-red-700 px-3 py-1 rounded-full text-xs font-bold animate-pulse">
                      <AlertTriangle size={14} /> ALTA CARGA DETECTADA
                    </div>
                  )}
                </div>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart 
                      data={chartData}
                      margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={darkMode ? '#334155' : '#f1f5f9'} />
                      <XAxis dataKey="date" fontSize={12} tickLine={false} axisLine={false} stroke={darkMode ? '#94a3b8' : '#64748b'} />
                      <YAxis fontSize={12} tickLine={false} axisLine={false} stroke={darkMode ? '#94a3b8' : '#64748b'} />
                      
                      <Tooltip 
                        cursor={false} 
                        shared={true}
                        animationDuration={150}
                        contentStyle={{
                          borderRadius: '12px', 
                          border: 'none', 
                          boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
                          backgroundColor: darkMode ? 'rgba(30, 41, 59, 0.95)' : 'rgba(255, 255, 255, 0.95)',
                          color: darkMode ? '#e2e8f0' : '#1e293b'
                        }} 
                      />

                      {disciplines.map((disc) => (
                        <Bar 
                          key={disc} 
                          dataKey={disc} 
                          stackId="a" 
                          fill={getDiscColor(disc)} 
                          barSize={40} 
                          radius={[2, 2, 0, 0]}
                          activeBar={{ stroke: 'rgba(0,0,0,0.1)', strokeWidth: 1 }} 
                        />
                      ))}
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* GRÁFICO DE DISCIPLINAS */}
              <div className={`p-6 rounded-2xl shadow-sm border ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
                <div className="flex items-center gap-2 mb-6">
                  <BarChart3 className="text-blue-600" size={20} />
                  <h3 className={`font-bold ${darkMode ? 'text-slate-200' : 'text-slate-800'}`}>Distribuição por Disciplina</h3>
                </div>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={disciplineData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {disciplineData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip 
                        contentStyle={{
                          borderRadius: '12px', 
                          border: 'none', 
                          boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
                          backgroundColor: darkMode ? 'rgba(30, 41, 59, 0.95)' : 'rgba(255, 255, 255, 0.95)',
                          color: darkMode ? '#e2e8f0' : '#1e293b'
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex flex-wrap gap-2 mt-4 justify-center">
                  {disciplineData.map((d) => (
                    <div key={d.name} className="flex items-center gap-1 text-xs">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: d.color }}></div>
                      <span className={darkMode ? 'text-slate-400' : 'text-slate-600'}>{d.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* LISTA DE CARDS */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {filteredTasks.map((task) => (
                <div key={task.id} className={`p-5 rounded-xl border shadow-sm hover:shadow-md transition-shadow ${task.completed ? 'border-slate-200 bg-slate-50 opacity-60' : darkMode ? 'border-slate-700 bg-slate-800' : 'border-slate-200 bg-white'}`}>
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex gap-2">
                      <span className={`text-[10px] uppercase font-bold px-2 py-1 rounded ${task.completed ? 'bg-slate-200 text-slate-500' : 'bg-blue-50 text-blue-600'}`}>{task.discipline}</span>
                      <select
                        value={task.priority}
                        onChange={(e) => task.id && updateTaskPriority(task.id, e.target.value as 'high' | 'medium' | 'low')}
                        className={`text-[10px] uppercase font-bold px-2 py-1 rounded border-0 cursor-pointer ${task.completed ? 'bg-slate-200 text-slate-500' : getPriorityColor(task.priority)}`}
                      >
                        <option value="high">Alta</option>
                        <option value="medium">Média</option>
                        <option value="low">Baixa</option>
                      </select>
                    </div>
                    <div className="flex gap-1">
                      <button
                        onClick={() => openEditModal(task)}
                        className={`p-2 rounded-lg transition-colors ${darkMode ? 'bg-slate-700 text-slate-400 hover:bg-slate-600 hover:text-slate-200' : 'bg-slate-100 text-slate-400 hover:bg-slate-200 hover:text-slate-600'}`}
                      >
                        <LayoutDashboard size={16} />
                      </button>
                      <button
                        onClick={() => task.id && deleteTask(task.id)}
                        className={`p-2 rounded-lg transition-colors ${darkMode ? 'bg-slate-700 text-slate-400 hover:bg-red-100 hover:text-red-600' : 'bg-slate-100 text-slate-400 hover:bg-red-100 hover:text-red-600'}`}
                      >
                        <Trash2 size={16} />
                      </button>
                      <button
                        onClick={() => task.id && toggleTaskCompletion(task.id)}
                        className={`p-2 rounded-lg transition-colors ${task.completed ? 'bg-green-100 text-green-600' : darkMode ? 'bg-slate-700 text-slate-400 hover:bg-green-100 hover:text-green-600' : 'bg-slate-100 text-slate-400 hover:bg-green-100 hover:text-green-600'}`}
                      >
                        <CheckCircle2 size={18} />
                      </button>
                    </div>
                  </div>
                  <h4 className={`font-bold my-3 line-clamp-2 ${task.completed ? 'text-slate-400 line-through' : darkMode ? 'text-slate-200' : 'text-slate-800'}`}>{task.title}</h4>
                  <div className={`flex items-center gap-2 text-sm ${task.completed ? 'text-slate-400' : darkMode ? 'text-slate-400' : 'text-slate-500'}`}><Calendar size={14} /><span>{task.date}</span></div>
                  {task.description && <p className={`text-xs mt-2 line-clamp-2 ${task.completed ? 'text-slate-400' : darkMode ? 'text-slate-500' : 'text-slate-400'}`}>{task.description}</p>}
                </div>
              ))}
            </div>

            {filteredTasks.length === 0 && tasks.length > 0 && (
              <div className={`text-center py-8 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                <p>Nenhuma tarefa encontrada com os filtros atuais.</p>
              </div>
            )}

            <button onClick={() => { if (confirm('Tem certeza que deseja excluir todas as tarefas? Esta ação não pode ser desfeita.')) { supabase.from('tasks').delete().eq('user_id', session.user.id).then(() => setTasks([])); } }} className="text-sm text-red-500 hover:underline">Limpar dados e importar outro arquivo</button>
          </div>
        )}

        {/* Modal para adicionar tarefa manual */}
        {showAddTaskModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className={`rounded-2xl shadow-xl max-w-md w-full p-6 ${darkMode ? 'bg-slate-800' : 'bg-white'}`}>
              <div className="flex justify-between items-center mb-4">
                <h3 className={`text-lg font-bold ${darkMode ? 'text-slate-100' : 'text-slate-900'}`}>Adicionar Tarefa Manual</h3>
                <button onClick={() => setShowAddTaskModal(false)} className={`p-1 rounded-lg ${darkMode ? 'hover:bg-slate-700 text-slate-400' : 'hover:bg-slate-100 text-slate-500'}`}>
                  <X size={20} />
                </button>
              </div>
              <div className="space-y-4">
                <div>
                  <label className={`block text-sm font-medium mb-1 ${darkMode ? 'text-slate-300' : 'text-slate-700'}`}>Título *</label>
                  <input
                    type="text"
                    value={newTask.title}
                    onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                    className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none ${darkMode ? 'bg-slate-700 border-slate-600 text-slate-100' : 'bg-slate-50 border-slate-200'}`}
                    placeholder="Título da tarefa"
                  />
                </div>
                <div>
                  <label className={`block text-sm font-medium mb-1 ${darkMode ? 'text-slate-300' : 'text-slate-700'}`}>Data de Vencimento *</label>
                  <input
                    type="date"
                    value={newTask.date}
                    onChange={(e) => setNewTask({ ...newTask, date: e.target.value })}
                    className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none ${darkMode ? 'bg-slate-700 border-slate-600 text-slate-100' : 'bg-slate-50 border-slate-200'}`}
                  />
                </div>
                <div>
                  <label className={`block text-sm font-medium mb-1 ${darkMode ? 'text-slate-300' : 'text-slate-700'}`}>Disciplina</label>
                  <input
                    type="text"
                    value={newTask.discipline}
                    onChange={(e) => setNewTask({ ...newTask, discipline: e.target.value })}
                    className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none ${darkMode ? 'bg-slate-700 border-slate-600 text-slate-100' : 'bg-slate-50 border-slate-200'}`}
                    placeholder="Nome da disciplina"
                  />
                </div>
                <div>
                  <label className={`block text-sm font-medium mb-1 ${darkMode ? 'text-slate-300' : 'text-slate-700'}`}>Prioridade</label>
                  <select
                    value={newTask.priority}
                    onChange={(e) => setNewTask({ ...newTask, priority: e.target.value as 'high' | 'medium' | 'low' })}
                    className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none ${darkMode ? 'bg-slate-700 border-slate-600 text-slate-100' : 'bg-slate-50 border-slate-200'}`}
                  >
                    <option value="high">Alta</option>
                    <option value="medium">Média</option>
                    <option value="low">Baixa</option>
                  </select>
                </div>
                <div>
                  <label className={`block text-sm font-medium mb-1 ${darkMode ? 'text-slate-300' : 'text-slate-700'}`}>Descrição</label>
                  <textarea
                    value={newTask.description}
                    onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                    className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none resize-none ${darkMode ? 'bg-slate-700 border-slate-600 text-slate-100' : 'bg-slate-50 border-slate-200'}`}
                    placeholder="Descrição opcional"
                    rows={3}
                  />
                </div>
                <div className="flex gap-2 pt-2">
                  <button
                    onClick={addManualTask}
                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 rounded-lg transition-colors"
                  >
                    Adicionar
                  </button>
                  <button
                    onClick={() => setShowAddTaskModal(false)}
                    className={`flex-1 font-bold py-2.5 rounded-lg transition-colors ${darkMode ? 'bg-slate-700 hover:bg-slate-600 text-slate-300' : 'bg-slate-100 hover:bg-slate-200 text-slate-700'}`}
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Modal para editar tarefa */}
        {showEditTaskModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className={`rounded-2xl shadow-xl max-w-md w-full p-6 ${darkMode ? 'bg-slate-800' : 'bg-white'}`}>
              <div className="flex justify-between items-center mb-4">
                <h3 className={`text-lg font-bold ${darkMode ? 'text-slate-100' : 'text-slate-900'}`}>Editar Tarefa</h3>
                <button onClick={() => setShowEditTaskModal(false)} className={`p-1 rounded-lg ${darkMode ? 'hover:bg-slate-700 text-slate-400' : 'hover:bg-slate-100 text-slate-500'}`}>
                  <X size={20} />
                </button>
              </div>
              <div className="space-y-4">
                <div>
                  <label className={`block text-sm font-medium mb-1 ${darkMode ? 'text-slate-300' : 'text-slate-700'}`}>Título *</label>
                  <input
                    type="text"
                    value={newTask.title}
                    onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                    className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none ${darkMode ? 'bg-slate-700 border-slate-600 text-slate-100' : 'bg-slate-50 border-slate-200'}`}
                    placeholder="Título da tarefa"
                  />
                </div>
                <div>
                  <label className={`block text-sm font-medium mb-1 ${darkMode ? 'text-slate-300' : 'text-slate-700'}`}>Data de Vencimento *</label>
                  <input
                    type="date"
                    value={newTask.date}
                    onChange={(e) => setNewTask({ ...newTask, date: e.target.value })}
                    className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none ${darkMode ? 'bg-slate-700 border-slate-600 text-slate-100' : 'bg-slate-50 border-slate-200'}`}
                  />
                </div>
                <div>
                  <label className={`block text-sm font-medium mb-1 ${darkMode ? 'text-slate-300' : 'text-slate-700'}`}>Disciplina</label>
                  <input
                    type="text"
                    value={newTask.discipline}
                    onChange={(e) => setNewTask({ ...newTask, discipline: e.target.value })}
                    className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none ${darkMode ? 'bg-slate-700 border-slate-600 text-slate-100' : 'bg-slate-50 border-slate-200'}`}
                    placeholder="Nome da disciplina"
                  />
                </div>
                <div>
                  <label className={`block text-sm font-medium mb-1 ${darkMode ? 'text-slate-300' : 'text-slate-700'}`}>Prioridade</label>
                  <select
                    value={newTask.priority}
                    onChange={(e) => setNewTask({ ...newTask, priority: e.target.value as 'high' | 'medium' | 'low' })}
                    className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none ${darkMode ? 'bg-slate-700 border-slate-600 text-slate-100' : 'bg-slate-50 border-slate-200'}`}
                  >
                    <option value="high">Alta</option>
                    <option value="medium">Média</option>
                    <option value="low">Baixa</option>
                  </select>
                </div>
                <div>
                  <label className={`block text-sm font-medium mb-1 ${darkMode ? 'text-slate-300' : 'text-slate-700'}`}>Descrição</label>
                  <textarea
                    value={newTask.description}
                    onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                    className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none resize-none ${darkMode ? 'bg-slate-700 border-slate-600 text-slate-100' : 'bg-slate-50 border-slate-200'}`}
                    placeholder="Descrição opcional"
                    rows={3}
                  />
                </div>
                <div className="flex gap-2 pt-2">
                  <button
                    onClick={updateTask}
                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 rounded-lg transition-colors"
                  >
                    Salvar
                  </button>
                  <button
                    onClick={() => setShowEditTaskModal(false)}
                    className={`flex-1 font-bold py-2.5 rounded-lg transition-colors ${darkMode ? 'bg-slate-700 hover:bg-slate-600 text-slate-300' : 'bg-slate-100 hover:bg-slate-200 text-slate-700'}`}
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Modal para salvar análise */}
        {showSaveAnalysisModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className={`rounded-2xl shadow-xl max-w-md w-full p-6 ${darkMode ? 'bg-slate-800' : 'bg-white'}`}>
              <div className="flex justify-between items-center mb-4">
                <h3 className={`text-lg font-bold ${darkMode ? 'text-slate-100' : 'text-slate-900'}`}>Salvar Análise</h3>
                <button onClick={() => setShowSaveAnalysisModal(false)} className={`p-1 rounded-lg ${darkMode ? 'hover:bg-slate-700 text-slate-400' : 'hover:bg-slate-100 text-slate-500'}`}>
                  <X size={20} />
                </button>
              </div>
              <div className="space-y-4">
                <div>
                  <label className={`block text-sm font-medium mb-1 ${darkMode ? 'text-slate-300' : 'text-slate-700'}`}>Nome da Análise *</label>
                  <input
                    type="text"
                    value={analysisName}
                    onChange={(e) => setAnalysisName(e.target.value)}
                    className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none ${darkMode ? 'bg-slate-700 border-slate-600 text-slate-100' : 'bg-slate-50 border-slate-200'}`}
                    placeholder="Ex: Junho 2026, Semana de provas"
                  />
                </div>
                <div className={`p-4 rounded-lg ${darkMode ? 'bg-slate-700' : 'bg-slate-50'}`}>
                  <p className={`text-sm ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}>
                    <strong>Total de tarefas:</strong> {tasks.length}<br />
                    <strong>Concluídas:</strong> {tasks.filter(t => t.completed).length}<br />
                    <strong>Pendentes:</strong> {tasks.filter(t => !t.completed).length}
                  </p>
                </div>
                <div className="flex gap-2 pt-2">
                  <button
                    onClick={saveAnalysis}
                    disabled={loading}
                    className="flex-1 bg-purple-600 hover:bg-purple-700 text-white font-bold py-2.5 rounded-lg transition-colors disabled:opacity-50"
                  >
                    {loading ? 'Salvando...' : 'Salvar'}
                  </button>
                  <button
                    onClick={() => setShowSaveAnalysisModal(false)}
                    className={`flex-1 font-bold py-2.5 rounded-lg transition-colors ${darkMode ? 'bg-slate-700 hover:bg-slate-600 text-slate-300' : 'bg-slate-100 hover:bg-slate-200 text-slate-700'}`}
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
          </>
        )}
      </main>
    </div>
  )
}

export default App