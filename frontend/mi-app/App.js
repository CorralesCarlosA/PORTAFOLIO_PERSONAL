import React, { useState, useEffect } from 'react';
import ProjectCard from './ProjectCard';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Image,
  Linking,
  ActivityIndicator,
  Modal,
  Platform,
  Animated
} from 'react-native';

const getDefaultApiUrl = () => {
  if (process.env.EXPO_PUBLIC_API_URL) {
    return process.env.EXPO_PUBLIC_API_URL;
  }
  if (
    typeof window !== 'undefined' &&
    window.location &&
    (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
  ) {
    return 'http://localhost:8000';
  }
  return 'https://backend-portafolio-41qp.onrender.com';
};

const API_URL = getDefaultApiUrl();

const resolveImageUrl = (url) => {
  if (!url) return '';
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('data:') || trimmed.startsWith('blob:')) return trimmed;
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) return trimmed;
  if (trimmed.startsWith('/uploads/')) return `${API_URL}${trimmed}`;
  if (trimmed.startsWith('uploads/')) return `${API_URL}/${trimmed}`;
  return `https://${trimmed}`;
};

const openSafeUrl = (url) => {
  if (!url) return;
  const trimmed = url.trim();
  if (!trimmed) return;
  const targetUrl = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  if (typeof window !== 'undefined' && window.open) {
    window.open(targetUrl, '_blank', 'noopener,noreferrer');
  } else {
    Linking.openURL(targetUrl).catch((err) => console.error("Error al abrir URL:", err));
  }
};

const fetchWithTimeout = async (url, options = {}, timeoutMs = 40000) => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, { ...options, signal: controller.signal });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    return await response.json();
  } finally {
    clearTimeout(timer);
  }
};

export default function App() {
  // Estado del Perfil
  const [profile, setProfile] = useState(null);

  // Estado de Proyectos, Ideas y Categorías
  const [projects, setProjects] = useState([]);
  const [ideas, setIdeas] = useState([]);
  const [adminProjects, setAdminProjects] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedItem, setSelectedItem] = useState(null); // Proyecto o Idea en modal
  const [loading, setLoading] = useState(true);

  const [hasAnimatedSkills, setHasAnimatedSkills] = useState(false);
  const [skillProgress] = useState(new Animated.Value(0));
  // Modales
  const [showAdminModal, setShowAdminModal] = useState(false);
  const [adminTab, setAdminTab] = useState('projects'); // 'projects' | 'ideas' | 'profile' | 'categories' | 'messages'

  // Auth & Admin State
  const [token, setToken] = useState(null);
  const [username, setUsername] = useState('Berbeny');
  const [password, setPassword] = useState('Solo12!!');

  // Formulario Edición de Perfil (Admin)
  const [editFullName, setEditFullName] = useState('');
  const [editHeadline, setEditHeadline] = useState('');
  const [editBio, setEditBio] = useState('');
  const [editIsAvailable, setEditIsAvailable] = useState(true);
  const [editEmail, setEditEmail] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editLinkedin, setEditLinkedin] = useState('');
  const [editGithub, setEditGithub] = useState('');
  const [editLocation, setEditLocation] = useState('');
  const [editCareerStartYear, setEditCareerStartYear] = useState('2021');
  const [editExperienceYears, setEditExperienceYears] = useState('5');
  const [editSkills, setEditSkills] = useState('');
  const [editPractices, setEditPractices] = useState('');
  const [editTrajectory, setEditTrajectory] = useState('');
  const [editCvUrl, setEditCvUrl] = useState('');
  const [selectedCvFile, setSelectedCvFile] = useState(null);
  const [editAvatarUrl, setEditAvatarUrl] = useState('');
  const [selectedAvatarFile, setSelectedAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState('');

  // Formulario Nuevo Proyecto (Admin)
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newRepo, setNewRepo] = useState('');
  const [newDoc, setNewDoc] = useState('');
  const [newImageUrl, setNewImageUrl] = useState('');
  const [newLiveUrl, setNewLiveUrl] = useState('');
  const [newImpact, setNewImpact] = useState('');
  const [newArchitecture, setNewArchitecture] = useState('');
  const [newLessons, setNewLessons] = useState('');
  const [newCatId, setNewCatId] = useState(1);
  const [selectedProjectImageFile, setSelectedProjectImageFile] = useState(null);
  const [selectedArchFile, setSelectedArchFile] = useState(null);

  // Formulario Nueva Idea de Desarrollo (Admin)
  const [newIdeaTitle, setNewIdeaTitle] = useState('');
  const [newIdeaDesc, setNewIdeaDesc] = useState('');
  const [newIdeaDoc, setNewIdeaDoc] = useState('');
  const [newIdeaRepo, setNewIdeaRepo] = useState('');
  const [newIdeaImageUrl, setNewIdeaImageUrl] = useState('');
  const [newIdeaLiveUrl, setNewIdeaLiveUrl] = useState('');
  const [newIdeaImpact, setNewIdeaImpact] = useState('');
  const [newIdeaArchitecture, setNewIdeaArchitecture] = useState('');
  const [newIdeaLessons, setNewIdeaLessons] = useState('');
  const [newIdeaCatId, setNewIdeaCatId] = useState(1);

  // Estado Edición de Proyecto / Idea Existente
  const [editingItem, setEditingItem] = useState(null);
  const [editItemTitle, setEditItemTitle] = useState('');
  const [editItemDesc, setEditItemDesc] = useState('');
  const [editItemRepo, setEditItemRepo] = useState('');
  const [editItemDoc, setEditItemDoc] = useState('');
  const [editItemImageUrl, setEditItemImageUrl] = useState('');
  const [editItemLiveUrl, setEditItemLiveUrl] = useState('');
  const [editItemImpact, setEditItemImpact] = useState('');
  const [editItemArchitecture, setEditItemArchitecture] = useState('');
  const [editItemLessons, setEditItemLessons] = useState('');
  const [editItemCatId, setEditItemCatId] = useState(1);
  const [editItemIsIdea, setEditItemIsIdea] = useState(false);
  const [selectedEditImageFile, setSelectedEditImageFile] = useState(null);
  const [selectedEditArchFile, setSelectedEditArchFile] = useState(null);

  // Formulario Nuevas Categorías (Admin)
  const [newCategoryName, setNewCategoryName] = useState('');

  // Mensajes Privados (Admin)
  const [messages, setMessages] = useState([]);

  // Votaciones ya realizadas en esta sesión (localStorage)
  const [votedItems, setVotedItems] = useState(() => {
    try {
      if (Platform.OS === 'web' && typeof localStorage !== 'undefined') {
        const stored = localStorage.getItem('portfolio_voted_items');
        return stored ? JSON.parse(stored) : [];
      }
    } catch (_) { }
    return [];
  });

  // Formulario Comentarios y Contacto
  const [commentAuthor, setCommentAuthor] = useState('');
  const [commentText, setCommentText] = useState('');
  const [msgEmail, setMsgEmail] = useState('');
  const [msgText, setMsgText] = useState('');
  const [toastMessage, setToastMessage] = useState('');

  const [loadingProgress] = useState(new Animated.Value(0));

  useEffect(() => {
    loadData();
  }, []);


  // Función para activar la animación al hacer Scroll hasta la sección
  const handleScroll = (event) => {
    if (hasAnimatedSkills) return; // Si ya se animó, no vuelve a ejecutar

    const offsetY = event.nativeEvent.contentOffset.y;
    // Dispara la animación cuando el usuario baja aproximadamente 300px-400px en la pantalla
    if (offsetY > 350) {
      setHasAnimatedSkills(true);
      Animated.timing(skillProgress, {
        toValue: 1,
        duration: 1500,
        useNativeDriver: false,
      }).start();
    }
  };


  const loadData = async () => {
    setLoading(true);
    await Promise.allSettled([
      fetchProfile(),
      fetchProjects(),
      fetchIdeas(),
      fetchCategories(),
    ]);
    setLoading(false);
  };

  const fetchProfile = async () => {
    try {
      const data = await fetchWithTimeout(`${API_URL}/profile`);
      setProfile(data);
      setEditFullName(data.full_name || '');
      setEditHeadline(data.headline || '');
      setEditBio(data.bio || '');
      setEditIsAvailable(data.is_available ?? true);
      setEditEmail(data.email || '');
      setEditPhone(data.phone || '');
      setEditLinkedin(data.linkedin_url || '');
      setEditGithub(data.github_url || '');
      setEditLocation(data.location || '');
      setEditCareerStartYear((data.career_start_year || 2021).toString());
      setEditExperienceYears((data.experience_years || 5).toString());
      setEditSkills(data.skills || '');
      setEditPractices(data.practices || '');
      setEditTrajectory(data.trajectory || '');
      setEditCvUrl(data.cv_url || '');
      setEditAvatarUrl(data.avatar_url || '');
      setAvatarPreview(data.avatar_url ? resolveImageUrl(data.avatar_url) : '');
    } catch (e) {
      console.error("Error al cargar perfil desde BD:", e);
    }
  };

  const fetchProjects = async () => {
    try {
      const data = await fetchWithTimeout(`${API_URL}/projects`);
      setProjects(data);
    } catch (e) {
      console.error("Error al cargar proyectos:", e);
    }
  };

  const fetchIdeas = async () => {
    try {
      const data = await fetchWithTimeout(`${API_URL}/ideas`);
      setIdeas(data);
    } catch (e) {
      console.error("Error al cargar ideas:", e);
    }
  };

  const fetchAdminProjects = async () => {
    if (!token) return;
    try {
      const res = await fetch(`${API_URL}/admin/projects`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setAdminProjects(data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const fetchCategories = async () => {
    try {
      const data = await fetchWithTimeout(`${API_URL}/categories`);
      setCategories(data);
      if (data.length > 0) {
        setNewCatId(data[0].id);
        setNewIdeaCatId(data[0].id);
      }
    } catch (e) {
      console.error("Error al cargar categorías:", e);
    }
  };

  const fetchAdminMessages = async () => {
    if (!token) return;
    try {
      const res = await fetch(`${API_URL}/admin/messages`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setMessages(data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Votación (para proyectos e ideas) — con bloqueo por sesión vía localStorage
  const handleVote = async (itemId) => {
    if (votedItems.includes(itemId)) {
      showToast("Ya has valorado esta idea. Vuelve en tu próxima visita.");
      return;
    }
    try {
      const res = await fetch(`${API_URL}/projects/${itemId}/vote`, { method: 'POST' });
      if (res.ok) {
        const data = await res.json();
        setProjects(prev => prev.map(p => p.id === itemId ? { ...p, votes_count: data.votes } : p));
        setIdeas(prev => prev.map(i => i.id === itemId ? { ...i, votes_count: data.votes } : i));
        if (selectedItem && selectedItem.id === itemId) {
          setSelectedItem(prev => ({ ...prev, votes_count: data.votes }));
        }
        // Registrar voto en localStorage para bloquear hasta nueva visita
        const newVoted = [...votedItems, itemId];
        setVotedItems(newVoted);
        try {
          if (Platform.OS === 'web' && typeof localStorage !== 'undefined') {
            localStorage.setItem('portfolio_voted_items', JSON.stringify(newVoted));
          }
        } catch (_) { }
        showToast("Valoración registrada. ¡Gracias por tu apoyo!");
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Comentarios (para proyectos e ideas)
  const handleComment = async () => {
    if (!commentAuthor.trim() || !commentText.trim()) {
      alert("Por favor completa tu nombre y comentario.");
      return;
    }
    try {
      const formData = new FormData();
      formData.append('author', commentAuthor);
      formData.append('content', commentText);

      const res = await fetch(`${API_URL}/projects/${selectedItem.id}/comment`, { method: 'POST', body: formData });
      if (res.ok) {
        const newComment = { id: Date.now(), author: commentAuthor, content: commentText };
        setSelectedItem(prev => ({
          ...prev,
          comments: [...(prev.comments || []), newComment]
        }));
        fetchProjects();
        fetchIdeas();
        setCommentAuthor('');
        setCommentText('');
        showToast("Comentario publicado exitosamente");
      }
    } catch (e) {
      alert("Error al enviar comentario");
    }
  };

  // Mensaje Privado
  const handlePrivateMsg = async () => {
    if (!msgEmail.trim() || !msgText.trim()) {
      alert("Ingresa tu email y el mensaje.");
      return;
    }
    try {
      const formData = new FormData();
      formData.append('sender_email', msgEmail);
      // Adjuntamos el nombre del proyecto explícitamente
      formData.append('message', `[Proyecto: ${selectedItem.title}] - ${msgText}`);

      const res = await fetch(`${API_URL}/projects/${selectedItem.id}/message`, { method: 'POST', body: formData });
      if (res.ok) {
        setMsgEmail('');
        setMsgText('');
        showToast("Mensaje enviado directamente al desarrollador");
      }
    } catch (e) {
      alert("Error al enviar mensaje");
    }
  };

  // Autenticación Administrador
  const handleLogin = async () => {
    if (!username || !password) {
      alert("Ingresa usuario y contraseña.");
      return;
    }
    try {
      const formData = new FormData();
      formData.append('username', username);
      formData.append('password', password);

      const res = await fetch(`${API_URL}/token`, { method: 'POST', body: formData });
      const data = await res.json();
      if (data.access_token) {
        setToken(data.access_token);
        showToast("Sesión administrativa iniciada correctamente");
        setTimeout(() => {
          fetchAdminProjects();
          fetchAdminMessages();
        }, 200);
      } else {
        alert("Usuario o contraseña incorrectos.");
      }
    } catch (e) {
      alert("Error al conectar con el servidor.");
    }
  };

  // Subida de foto de perfil desde archivo local (Web)
  const handlePickLocalImage = () => {
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = 'image/*';
      input.onchange = (e) => {
        const file = e.target.files[0];
        if (file) {
          setSelectedAvatarFile(file);
          setAvatarPreview(URL.createObjectURL(file));
          showToast("Foto de perfil seleccionada. Presiona 'Guardar Todo el Perfil' para aplicar.");
        }
      };
      input.click();
    } else {
      alert("Copia y pega la URL directa de la imagen en el campo correspondiente.");
    }
  };

  // Subida de CV desde archivo local (Web)
  const handlePickLocalCv = () => {
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = '.pdf,application/pdf';
      input.onchange = (e) => {
        const file = e.target.files[0];
        if (file) {
          setSelectedCvFile(file);
          setEditCvUrl(file.name);
          showToast(`Archivo CV '${file.name}' seleccionado. Presiona 'Guardar Todo el Perfil' para subirlo.`);
        }
      };
      input.click();
    }
  };

  // Subida de imagen de proyecto desde archivo local (Web)
  const handlePickLocalProjectImage = (isEditing = false) => {
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = 'image/*';
      input.onchange = (e) => {
        const file = e.target.files[0];
        if (file) {
          if (isEditing) {
            setSelectedEditImageFile(file);
            setEditItemImageUrl(file.name);
          } else {
            setSelectedProjectImageFile(file);
            setNewImageUrl(file.name);
          }
          showToast(`Imagen '${file.name}' seleccionada.`);
        }
      };
      input.click();
    }
  };

  // Subida de diagrama de arquitectura desde archivo local (Web)
  const handlePickLocalArchDiagram = (isEditing = false) => {
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = 'image/*';
      input.onchange = (e) => {
        const file = e.target.files[0];
        if (file) {
          if (isEditing) {
            setSelectedEditArchFile(file);
            setEditItemArchitecture(file.name);
          } else {
            setSelectedArchFile(file);
            setNewArchitecture(file.name);
          }
          showToast(`Diagrama '${file.name}' seleccionado.`);
        }
      };
      input.click();
    }
  };

  // Admin: Actualizar Perfil
  const handleSaveProfile = async () => {
    try {
      const formData = new FormData();
      formData.append('full_name', editFullName);
      formData.append('headline', editHeadline);
      formData.append('bio', editBio);
      formData.append('is_available', editIsAvailable ? 'true' : 'false');
      formData.append('email', editEmail);
      formData.append('phone', editPhone);
      formData.append('linkedin_url', editLinkedin);
      formData.append('github_url', editGithub);
      formData.append('location', editLocation);
      formData.append('career_start_year', editCareerStartYear);
      formData.append('experience_years', editExperienceYears);
      formData.append('skills', editSkills);
      formData.append('practices', editPractices);
      formData.append('trajectory', editTrajectory);

      formData.append('cv_url', editCvUrl ? editCvUrl.trim() : '');
      if (selectedCvFile) {
        formData.append('cv_file', selectedCvFile);
      }

      formData.append('avatar_url', editAvatarUrl ? editAvatarUrl.trim() : '');
      if (selectedAvatarFile) {
        formData.append('avatar', selectedAvatarFile);
      }

      const res = await fetch(`${API_URL}/admin/profile`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData
      });
      if (res.ok) {
        const updated = await res.json();
        setProfile(updated);
        setSelectedAvatarFile(null);
        setSelectedCvFile(null);
        if (updated.avatar_url) {
          setEditAvatarUrl(updated.avatar_url);
          setAvatarPreview(resolveImageUrl(updated.avatar_url));
        }
        if (updated.cv_url) {
          setEditCvUrl(updated.cv_url);
        }
        showToast("Perfil, foto de perfil y habilidades guardados en la base de datos");
      } else {
        alert("Error al guardar perfil.");
      }
    } catch (e) {
      alert("Error al guardar perfil.");
    }
  };

  // Admin: Crear Proyecto
  const handleCreateProject = async () => {
    if (!newTitle || !newDesc) {
      alert("Completa el título y descripción del proyecto.");
      return;
    }
    try {
      const formData = new FormData();
      formData.append('title', newTitle.trim());
      formData.append('description', newDesc.trim());
      formData.append('repository_url', newRepo.trim() || 'https://github.com/');
      formData.append('problem_document', newDoc.trim());
      formData.append('image_url', newImageUrl.trim());
      formData.append('live_url', newLiveUrl.trim());
      formData.append('impact_statement', newImpact.trim());
      formData.append('architecture_image_url', newArchitecture.trim());
      formData.append('lessons_learned', newLessons.trim());
      formData.append('category_id', newCatId);
      formData.append('is_active', 'true');
      formData.append('is_idea', 'false');

      if (selectedProjectImageFile) {
        formData.append('image_file', selectedProjectImageFile);
      }
      if (selectedArchFile) {
        formData.append('architecture_file', selectedArchFile);
      }

      const res = await fetch(`${API_URL}/admin/projects`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData
      });
      if (res.ok) {
        setNewTitle(''); setNewDesc(''); setNewRepo(''); setNewDoc(''); setNewImageUrl(''); setNewLiveUrl('');
        setNewImpact(''); setNewArchitecture(''); setNewLessons('');
        setSelectedProjectImageFile(null);
        setSelectedArchFile(null);
        fetchProjects();
        fetchAdminProjects();
        showToast("Proyecto registrado exitosamente con todos sus enlaces y recursos");
      } else {
        alert("Error al guardar el proyecto en el servidor.");
      }
    } catch (e) {
      alert("Error al crear proyecto.");
    }
  };

  const handleCreateIdea = async () => {
    if (!newIdeaTitle.trim() || !newIdeaDesc.trim()) {
      alert("Por favor completa al menos el título y la descripción de la idea.");
      return;
    }
    try {
      const formData = new FormData();
      formData.append('title', newIdeaTitle.trim());
      formData.append('description', newIdeaDesc.trim());
      formData.append('repository_url', newIdeaRepo.trim());
      formData.append('problem_document', newIdeaDoc.trim());
      formData.append('image_url', newIdeaImageUrl.trim());
      formData.append('live_url', newIdeaLiveUrl.trim());
      formData.append('impact_statement', newIdeaImpact.trim());
      formData.append('architecture_image_url', newIdeaArchitecture.trim());
      formData.append('lessons_learned', newIdeaLessons.trim());
      formData.append('category_id', newIdeaCatId || categories[0]?.id || 1);
      formData.append('is_active', 'true');
      formData.append('is_idea', 'true');

      const res = await fetch(`${API_URL}/admin/projects`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData,
      });

      if (res.ok) {
        setNewIdeaTitle('');
        setNewIdeaDesc('');
        setNewIdeaRepo('');
        setNewIdeaDoc('');
        setNewIdeaImageUrl('');
        setNewIdeaLiveUrl('');
        setNewIdeaImpact('');
        setNewIdeaArchitecture('');
        setNewIdeaLessons('');

        await fetchIdeas();
        await fetchAdminProjects();
        showToast("💡 Nueva idea registrada correctamente en el Laboratorio");
      } else {
        const errorData = await res.json();
        alert(`Error del servidor: ${errorData.detail || 'No se pudo guardar la idea'}`);
      }
    } catch (e) {
      console.error("Error al crear idea:", e);
      alert("Error de conexión al intentar guardar la idea.");
    }
  };

  // Admin: Abrir Edición de Proyecto o Idea
  const handleStartEdit = (item) => {
    setEditingItem(item);
    setEditItemTitle(item.title || '');
    setEditItemDesc(item.description || '');
    setEditItemRepo(item.repository_url || '');
    setEditItemDoc(item.problem_document || '');
    setEditItemImageUrl(item.image_url || '');
    setEditItemLiveUrl(item.live_url || '');
    setEditItemImpact(item.impact_statement || '');
    setEditItemArchitecture(item.architecture_image_url || '');
    setEditItemLessons(item.lessons_learned || '');
    setEditItemCatId(item.category_id || 1);
    setEditItemIsIdea(Boolean(item.is_idea));
    setSelectedEditImageFile(null);
    setSelectedEditArchFile(null);
  };

  // Admin: Guardar Edición de Proyecto o Idea
  const handleSaveEdit = async () => {
    if (!editingItem) return;
    try {
      const formData = new FormData();
      formData.append('title', editItemTitle.trim());
      formData.append('description', editItemDesc.trim());
      formData.append('repository_url', editItemRepo.trim());
      formData.append('problem_document', editItemDoc.trim());
      formData.append('image_url', editItemImageUrl.trim());
      formData.append('live_url', editItemLiveUrl.trim());
      formData.append('impact_statement', editItemImpact.trim());
      formData.append('architecture_image_url', editItemArchitecture.trim());
      formData.append('lessons_learned', editItemLessons.trim());
      formData.append('category_id', editItemCatId);
      formData.append('is_active', editingItem.is_active ? 'true' : 'false');
      formData.append('is_idea', editItemIsIdea ? 'true' : 'false');

      if (selectedEditImageFile) {
        formData.append('image_file', selectedEditImageFile);
      }
      if (selectedEditArchFile) {
        formData.append('architecture_file', selectedEditArchFile);
      }

      const res = await fetch(`${API_URL}/admin/projects/${editingItem.id}`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData
      });
      if (res.ok) {
        setEditingItem(null);
        setSelectedEditImageFile(null);
        setSelectedEditArchFile(null);
        fetchProjects();
        fetchIdeas();
        fetchAdminProjects();
        showToast("Elemento actualizado correctamente en la base de datos");
      } else {
        alert("Error al guardar cambios en el servidor.");
      }
    } catch (e) {
      alert("Error al actualizar.");
    }
  };

  // Admin: Toggle Estado (Activar / Desactivar)
  const handleToggleProjectStatus = async (projectId, currentStatus) => {
    try {
      const formData = new FormData();
      formData.append('is_active', (!currentStatus).toString());

      const res = await fetch(`${API_URL}/admin/projects/${projectId}/status`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData
      });
      if (res.ok) {
        fetchProjects();
        fetchIdeas();
        fetchAdminProjects();
        showToast(!currentStatus ? "Elemento activado y visible públicamente" : "Elemento desactivado");
      }
    } catch (e) {
      alert("Error al cambiar estado.");
    }
  };

  // Admin: Eliminar Proyecto o Idea
  const handleDeleteProject = async (projectId) => {
    if (!window.confirm("¿Seguro que deseas eliminar este registro de la base de datos?")) return;
    try {
      const res = await fetch(`${API_URL}/admin/projects/${projectId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        fetchProjects();
        fetchIdeas();
        fetchAdminProjects();
        showToast("Registro eliminado de la base de datos");
      }
    } catch (e) {
      alert("Error al eliminar.");
    }
  };

  // Admin: Crear Categoría
  const handleCreateCategory = async () => {
    if (!newCategoryName.trim()) return;
    try {
      const formData = new FormData();
      formData.append('name', newCategoryName);

      const res = await fetch(`${API_URL}/admin/categories`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData
      });
      if (res.ok) {
        setNewCategoryName('');
        fetchCategories();
        showToast("Categoría agregada correctamente");
      }
    } catch (e) {
      alert("Error al agregar categoría.");
    }
  };

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 4000);
  };

  // Filtro de proyectos
  const filteredProjects = projects.filter(p => {
    const matchesCategory = selectedCategory === 0 || p.category_id === selectedCategory;
    const matchesSearch = p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  // Cálculo dinámico de años de experiencia
  const currentYear = new Date().getFullYear();
  const calculatedExperienceYears = profile?.career_start_year
    ? Math.max(1, currentYear - profile.career_start_year)
    : (profile?.experience_years || 5);

  const formattedAvatar = avatarPreview
    ? resolveImageUrl(avatarPreview)
    : profile?.avatar_url
      ? resolveImageUrl(profile.avatar_url)
      : "https://github.com/CorralesCarlosA.png";

  // Lista de habilidades parsed — soporta formato "Nombre:Puntuación" y "Nombre"
  const skillsList = (profile?.skills || "Python:95, FastAPI:90, Django:80, APIs REST:92, PostgreSQL:85, SQLite:88, Docker:70, Git:87, Automatización IA:82, React Native:65, JavaScript:72")
    .split(',')
    .map(s => s.trim())
    .filter(Boolean)
    .map(s => {
      const parts = s.split(':');
      if (parts.length === 2 && !isNaN(parseInt(parts[1], 10))) {
        return { name: parts[0].trim(), score: Math.min(100, Math.max(0, parseInt(parts[1], 10))) };
      }
      return { name: s, score: null };
    });

  const getDevIcon = (skillName) => {
    const name = skillName.toLowerCase().replace(/ /g, '');
    const map = {
      'python': 'python/python-original.svg',
      'fastapi': 'fastapi/fastapi-original.svg',
      'django': 'django/django-plain.svg',
      'javascript': 'javascript/javascript-original.svg',
      'reactnative': 'react/react-original.svg',
      'react': 'react/react-original.svg',
      'postgresql': 'postgresql/postgresql-original.svg',
      'sqlite': 'sqlite/sqlite-original.svg',
      'docker': 'docker/docker-original.svg',
      'git': 'git/git-original.svg',
      'html': 'html5/html5-original.svg',
      'css': 'css3/css3-original.svg',
      'apisrest': 'postman/postman-original.svg'
    };
    const path = map[name] || 'linux/linux-original.svg';
    return `https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/${path}`;
  };

  const adminRealProjects = adminProjects.filter(p => !p.is_idea);
  const adminIdeaProjects = adminProjects.filter(p => p.is_idea);

  return (
    <View style={styles.container}>

      {/* NOTIFICACIÓN TOAST LIMPIA */}
      {toastMessage ? (
        <View style={styles.toast}>
          <Text style={styles.toastText}>{toastMessage}</Text>
        </View>
      ) : null}

      {/* NAVBAR SUPERIOR EJECUTIVO (SIN FOTO REPETIDA NI REDUNDANCIA) */}
      <View style={styles.navbar}>
        <View style={styles.brandContainer}>
          <View style={styles.brandBadge}>
            <Text style={styles.brandBadgeText}>CD</Text>
          </View>
          <View>
            <Text style={styles.brandTitle}>{profile?.full_name || "Carlos Andrés Corrales Díaz"}</Text>
            <View style={styles.statusIndicator}>
              <View style={[styles.statusDot, { backgroundColor: profile?.is_available ? '#10b981' : '#64748b' }]} />
              <Text style={styles.statusText}>
                {profile?.is_available ? "Disponible para nuevos proyectos" : "No disponible temporalmente"}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.navLinks}>
          {profile?.github_url ? (
            <TouchableOpacity style={styles.socialNavBtn} onPress={() => Linking.openURL(profile.github_url)}>
              <Text style={styles.socialNavBtnText}>GitHub</Text>
            </TouchableOpacity>
          ) : null}

          {profile?.linkedin_url ? (
            <TouchableOpacity style={styles.socialNavBtn} onPress={() => Linking.openURL(profile.linkedin_url)}>
              <Text style={styles.socialNavBtnText}>LinkedIn</Text>
            </TouchableOpacity>
          ) : null}
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}>
        {/* // <--- CAPTURA EL SCROLL DE FORMA FLUIDA (60 FPS */}
        {/* ========================================================================= */}
        {/* PRIMER DIV GRANDE: CARTELERA DE EXPERIENCIA Y CAPACIDADES TÉCNICAS         */}
        {/* ========================================================================= */}
        <View style={styles.billboardContainer}>
          <View style={styles.billboardGrid}>

            {/* COLUMNA 1: FOTO EN MARCO DE CARTELERA PANORÁMICA */}
            <View style={styles.billboardPosterCol}>
              <View style={styles.billboardPosterFrame}>
                <Image
                  source={{ uri: formattedAvatar }}
                  style={styles.billboardPosterImage}
                  resizeMode="cover"
                />
                <View style={styles.billboardPosterOverlay}>
                  <Text style={styles.posterNameText}>
                    {profile?.full_name || "Carlos Andrés Corrales Díaz"}
                  </Text>
                  <Text style={styles.posterRoleText}>
                    {profile?.headline ? profile.headline.split('|')[0].trim() : "Ingeniero de Sistemas"}
                  </Text>
                  <View style={styles.locationPill}>
                    <Text style={styles.locationPillText}>
                      {profile?.location || "Quibdó - Chocó - Colombia"}
                    </Text>
                  </View>
                </View>
              </View>

              {/* BOTÓN PARA VER / DESCARGAR CSV DEBAJO DE LA IMAGEN */}
              <TouchableOpacity
                style={styles.csvActionButton}
                onPress={() => {
                  // Si hay una URL en el perfil la abre; de lo contrario consulta el endpoint del backend
                  const targetUrl = profile?.cv_url
                    ? (profile.cv_url.startsWith('http') ? profile.cv_url : `${API_URL}${profile.cv_url}`)
                    : `${API_URL}/profile/csv`;
                  Linking.openURL(targetUrl);
                }}
                activeOpacity={0.8}
              >
                <Image
                  source={require('./assets/pdf.png')}
                  style={styles.csvIconImage}
                  resizeMode="contain"
                />
                <Text style={styles.csvActionButtonText}>Ver / Descargar CSV</Text>
              </TouchableOpacity>

              <View style={styles.trajectoryBox}>

                <Text style={styles.capabilitiesHeader}>Mi Trayectoria Profesional:</Text>

                <Text style={[styles.billboardBioText, { fontSize: 12, lineHeight: 18, marginBottom: 0 }]}>

                  {profile?.trajectory || "Ingeniero de Sistemas enfocado en la construcción de arquitecturas backend escalables, consumo y diseño de APIs RESTful y soluciones de software de alto rendimiento."}

                </Text>

              </View>

              {/* TRAYECTORIA CV EN COLUMNA IZQUIERDA */}
              {profile?.trajectory ? (
                <View style={[styles.trajectoryBox, { marginTop: 12 }]}>
                  <Text style={styles.capabilitiesHeader}>Mi Trayectoria Profesional:</Text>
                  <Text style={[styles.billboardBioText, { fontSize: 12, lineHeight: 18, marginBottom: 0 }]}>
                    {(profile?.trajectory && profile.trajectory.trim() !== '')
                      ? profile.trajectory
                      : "Ingeniero de Sistemas enfocado en la construcción de arquitecturas backend escalables, consumo y diseño de APIs RESTful y soluciones de software de alto rendimiento."}
                  </Text>
                </View>
              ) : null}
            </View>

            {/* COLUMNA 2: EXPERIENCIA, CAPACIDADES Y PROPUESTA DE VALOR */}
            <View style={styles.billboardDetailsCol}>
              <View style={styles.sectionPillTag}>
                <Text style={styles.sectionPillTagText}>EXPERIENCIA Y CAPACIDADES PROFESIONALES</Text>
              </View>

              <Text style={styles.billboardMainTitle}>
                {profile?.headline || "Arquitectura de Software, Backend de Alto Rendimiento y Automatización IA"}
              </Text>

              <Text style={styles.billboardBioText}>
                {profile?.bio || "Especialista en desarrollo backend con Python, diseño y construcción de APIs RESTful de alto rendimiento, arquitecturas escalables, gestión de bases de datos relacionales y automatización inteligente con Inteligencia Artificial."}
              </Text>

              {/* TARJETA DESTACADA: CONTADOR DE AÑOS DE EXPERIENCIA */}
              <View style={styles.experienceMetricCard}>

                <View style={styles.experienceMetricHeader}>
                  <Text style={styles.experienceNumber}>+{calculatedExperienceYears}</Text>
                  <View style={styles.experienceLabelBox}>
                    <Text style={styles.experienceTitle}>Años de Experiencia Profesional</Text>
                    <Text style={styles.experienceSub}>
                      Trayectoria técnica continua desde el año {profile?.career_start_year || 2021}
                    </Text>
                  </View>
                </View>
                <Text style={styles.experienceDetailDescription}>
                  Experiencia sólida construyendo arquitecturas seguras, optimizando consultas de bases de datos y desarrollando APIs robustas listas para entornos de producción.
                </Text>
              </View>

              {/* ¿QUÉ PUEDO CONSTRUIR PARA TU EMPRESA? */}
              <View style={styles.capabilitiesBox}>
                <Text style={styles.capabilitiesHeader}>Soluciones y Capacidades Técnicas:</Text>
                <View style={styles.capabilitiesGrid}>
                  <View style={styles.capabilityItem}>
                    <Text style={styles.capabilityDot}>•</Text>
                    <Text style={styles.capabilityText}>
                      <Text style={styles.capabilityBold}>Backend en Python (FastAPI / Django):</Text> Servicios asíncronos de baja latencia y alta concurrencia.
                    </Text>
                  </View>
                  <View style={styles.capabilityItem}>
                    <Text style={styles.capabilityDot}>•</Text>
                    <Text style={styles.capabilityText}>
                      <Text style={styles.capabilityBold}>APIs RESTful Seguras:</Text> Autenticación JWT, documentación OpenAPI, validación estricta y arquitectura modular.
                    </Text>
                  </View>
                  <View style={styles.capabilityItem}>
                    <Text style={styles.capabilityDot}>•</Text>
                    <Text style={styles.capabilityText}>
                      <Text style={styles.capabilityBold}>Bases de Datos Relacionales:</Text> Modelado y optimización en PostgreSQL y SQLite con ORM SQLAlchemy.
                    </Text>
                  </View>
                  <View style={styles.capabilityItem}>
                    <Text style={styles.capabilityDot}>•</Text>
                    <Text style={styles.capabilityText}>
                      <Text style={styles.capabilityBold}>Automatización con IA:</Text> Integración de agentes inteligentes, pipelines LLM y procesamiento de datos.
                    </Text>
                  </View>
                </View>
              </View>

              {(profile?.trajectory) ? (
                <View style={styles.trajectoryBox}>
                  <Text style={styles.capabilitiesHeader}>Mi Trayectoria:</Text>
                  <Text style={styles.billboardBioText}>{profile.trajectory}</Text>
                </View>
              ) : null}

              {/* BOTONES DE ACCIÓN DIRECTA */}
              <View style={styles.actionButtonsRow}>
                {profile?.cv_url ? (
                  <TouchableOpacity
                    style={styles.primaryActionBtn}
                    onPress={() => {
                      // Formateamos la URL correctamente
                      const rawUrl = profile.cv_url.strip ? profile.cv_url.strip() : profile.cv_url;
                      const targetUrl = rawUrl.startsWith('http')
                        ? rawUrl
                        : `${API_URL}${rawUrl.startsWith('/') ? '' : '/'}${rawUrl}`;

                      Linking.openURL(targetUrl);
                    }}
                  >
                    <Text style={styles.primaryActionBtnText}>Descargar CV</Text>
                  </TouchableOpacity>
                ) : null}

                {profile?.email ? (
                  <TouchableOpacity
                    style={profile?.cv_url ? styles.secondaryActionBtn : styles.primaryActionBtn}
                    onPress={() => Linking.openURL(`mailto:${profile.email}`)}
                  >
                    <Text style={profile?.cv_url ? styles.secondaryActionBtnText : styles.primaryActionBtnText}>Contactar por Correo</Text>
                  </TouchableOpacity>
                ) : null}

                {profile?.phone ? (
                  <TouchableOpacity
                    style={styles.secondaryActionBtn}
                    onPress={() => Linking.openURL(`tel:${profile.phone}`)}
                  >
                    <Text style={styles.secondaryActionBtnText}>Llamar: {profile.phone}</Text>
                  </TouchableOpacity>
                ) : null}

                {profile?.github_url ? (
                  <TouchableOpacity
                    style={styles.outlineActionBtn}
                    onPress={() => Linking.openURL(profile.github_url)}
                  >
                    <Text style={styles.outlineActionBtnText}>Ver Repositorios en GitHub</Text>
                  </TouchableOpacity>
                ) : null}
              </View>

            </View>
          </View>
        </View>


        <View style={styles.skillsSectionContainer}>

          {profile?.practices ? (
            <View style={{ marginBottom: 32 }}>
              <View style={styles.sectionTitleRow}>
                <View>
                  <Text style={styles.sectionHeading}>Buenas Prácticas & Metodologías</Text>
                  <Text style={styles.sectionSubheading}>Enfoques y principios que aplico en el desarrollo de software</Text>
                </View>
              </View>
              <View style={styles.skillsChipsWrapper}>
                {profile.practices.split(',').map((prac, idx) => (
                  <View key={idx} style={styles.skillChipCard}>
                    <Text style={styles.skillChipLabel}>✔️ {prac.trim()}</Text>
                  </View>
                ))}
              </View>
            </View>
          ) : null}

          <View style={styles.sectionTitleRow}>
            <View>
              <Text style={styles.sectionHeading}>Habilidades Técnicas & Stack de Desarrollo</Text>
              <Text style={styles.sectionSubheading}>
                Tecnologías y herramientas que domino para construir software de producción
              </Text>
            </View>
          </View>

          <View style={styles.skillsChipsWrapper}>
            {skillsList.map((skill, index) => {
              const targetScore = skill.score !== null && !isNaN(skill.score) ? skill.score : 80;

              return (
                <View key={index} style={styles.skillChipCard}>
                  <View style={styles.skillChipTopRow}>
                    <Image
                      source={{ uri: getDevIcon(skill.name) }}
                      style={{ width: 24, height: 24, marginRight: 8 }}
                    />
                    <Text style={styles.skillChipLabel}>{skill.name}</Text>
                    <Text style={styles.skillChipScore}>{targetScore}%</Text>
                  </View>

                  {/* BARRA CON INTERPOLACIÓN SEGURA */}
                  <View style={styles.skillBarTrack}>
                    <Animated.View
                      style={[
                        styles.skillBarFill,
                        {
                          width: skillProgress.interpolate({
                            inputRange: [0, 1],
                            outputRange: ['0%', `${targetScore}%`],
                          }),
                          backgroundColor: targetScore >= 85
                            ? '#10b981'
                            : targetScore >= 70
                              ? '#38bdf8'
                              : '#f59e0b'
                        }
                      ]}
                    />
                  </View>
                </View>
              );
            })}

          </View>
        </View>
        {/* SECCIÓN DESTACADA: STACK Y PLATAFORMA DE DESPLIEGUE */}
        <View style={styles.portfolioTechFullCard}>
          <View style={styles.portfolioTechHeader}>
            <View style={styles.techBadgePill}>
              <Text style={styles.techBadgePillText}>INFRAESTRUCTURA & DESPLIEGUE EN LA NUBE</Text>
            </View>
            <Text style={styles.portfolioTechTitle}>
              ¿Cómo y dónde está desplegado este portafolio?
            </Text>
            <Text style={styles.portfolioTechSubtitle}>
              Arquitectura desacoplada en producción utilizando plataformas Cloud de alto rendimiento.
            </Text>
          </View>

          <View style={styles.portfolioTechGrid}>
            {/* FRONTEND - VERCEL */}
            <View style={styles.techSpecBox}>
              <View style={styles.platformBadge}>
                <Text style={styles.platformBadgeText}>Alojado en Vercel</Text>
              </View>
              <Text style={styles.techSpecCategory}>Frontend Web</Text>
              <Text style={styles.techSpecMain}>React Native / Expo Web</Text>
              <Text style={styles.techSpecDesc}>
                Compilado como Single Page Application (SPA) y desplegado con integración continua (CI/CD) en Vercel para garantizar baja latencia y distribución global por CDN.
              </Text>
            </View>

            {/* BACKEND - RENDER */}
            <View style={styles.techSpecBox}>
              <View style={styles.platformBadge}>
                <Text style={styles.platformBadgeText}>Alojado en Render</Text>
              </View>
              <Text style={styles.techSpecCategory}>Backend API REST</Text>
              <Text style={styles.techSpecMain}>Python & FastAPI</Text>
              <Text style={styles.techSpecDesc}>
                Servicio web asíncrono ejecutado en un entorno contenedorizado dentro de Render, gestionando autenticación JWT, peticiones CORS y endpoints RESTful.
              </Text>
            </View>

            {/* BASE DE DATOS - SUPABASE */}
            <View style={styles.techSpecBox}>
              <View style={styles.platformBadge}>
                <Text style={styles.platformBadgeText}>Base de Datos en Supabase</Text>
              </View>
              <Text style={styles.techSpecCategory}>Persistencia Relacional</Text>
              <Text style={styles.techSpecMain}>PostgreSQL (SQLAlchemy)</Text>
              <Text style={styles.techSpecDesc}>
                Base de datos gestionada en la nube con Supabase, administrada mediante el ORM SQLAlchemy para asegurar la integridad de proyectos, votos y mensajes.
              </Text>
            </View>
          </View>
        </View>
        {/* SECCIÓN 4: PROYECTOS REALIZADOS & CÓDIGO FUENTE                           */}
        {/* ========================================================================= */}
        <View style={styles.projectsSectionContainer}>
          <View style={styles.sectionTitleRow}>
            <View>
              <Text style={styles.sectionHeading}>Proyectos Realizados & Código Fuente</Text>
              <Text style={styles.sectionSubheading}>
                Sistemas construidos con arquitectura backend completa, documentación y pruebas
              </Text>
            </View>
          </View>

          {/* BÚSQUEDA Y CATEGORÍAS */}
          <View style={styles.filterBar}>
            <View style={styles.searchContainer}>
              <TextInput
                placeholder="Buscar proyecto por título o descripción..."
                placeholderTextColor="#64748b"
                value={searchQuery}
                onChangeText={setSearchQuery}
                style={styles.searchInputField}
              />
              {searchQuery ? (
                <TouchableOpacity onPress={() => setSearchQuery('')} style={{ paddingHorizontal: 8 }}>
                  <Text style={{ color: '#94a3b8', fontSize: 14 }}>Limpiar</Text>
                </TouchableOpacity>
              ) : null}
            </View>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryScrollContainer}>

              <TouchableOpacity
                style={[styles.categoryPillBtn, selectedCategory === 0 && styles.categoryPillBtnActive]}
                onPress={() => setSelectedCategory(0)}
              >
                <Text style={[styles.categoryPillText, selectedCategory === 0 && styles.categoryPillTextActive]}>
                  Todos ({projects.length})
                </Text>
              </TouchableOpacity>

              {categories.map(cat => {
                const count = projects.filter(p => p.category_id === cat.id).length;
                const isActive = selectedCategory === cat.id;
                return (

                  <TouchableOpacity
                    key={cat.id}
                    style={[styles.categoryPillBtn, isActive && styles.categoryPillBtnActive]}
                    onPress={() => setSelectedCategory(cat.id)}
                  >
                    <Text style={[styles.categoryPillText, isActive && styles.categoryPillTextActive]}>
                      {cat.name} ({count})
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>

          {loading ? (
            <View style={styles.loadingBox}>
              <ActivityIndicator size="large" color="#38bdf8" />
              <Text style={styles.loadingLabel}>Cargando proyectos desde la base de datos...</Text>
            </View>
          ) : filteredProjects.length === 0 ? (
            <View style={styles.emptyCardBox}>
              <Text style={styles.emptyTitleText}>No se encontraron proyectos en esta categoría</Text>
              <Text style={styles.emptySubtitleText}>Prueba con otro filtro o consulta el Panel de Control.</Text>
            </View>
          ) : (
            <View style={styles.projectsGrid}>
              {filteredProjects.map((project) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  onSelect={setSelectedItem}
                  onVote={handleVote}
                />
              ))}
            </View>
          )}
        </View>


        {/* SECCIÓN IDEAS DE DESARROLLO (A TODO LO LARGO, UNA SOBRE OTRA) */}
        {/* SECCIÓN IDEAS DE DESARROLLO (PANORÁMICA DE LADO A LADO) */}
        <View style={styles.ideasSectionContainer}>
          <View style={styles.sectionTitleRow}>
            <View style={styles.labBadge}>
              <Text style={styles.labBadgeText}>LABORATORIO DE INNOVACIÓN</Text>
            </View>
            <Text style={styles.sectionHeading}>Ideas de Desarrollo</Text>
            <Text style={styles.sectionSubheading}>
              Iniciativas y arquitecturas en fase de diseño. Apoya las propuestas con tu valoración y deja sugerencias.
            </Text>
          </View>

          {ideas.length === 0 ? (
            <View style={styles.emptyCardBox}>
              <Text style={styles.emptyTitleText}>No hay ideas de desarrollo publicadas actualmente</Text>
            </View>
          ) : (
            <View style={styles.ideasVerticalStack}>
              {ideas.map((idea) => (
                <TouchableOpacity
                  key={idea.id}
                  style={styles.ideaFullWidthCard}
                  onPress={() => setSelectedItem(idea)}
                  activeOpacity={0.88}
                >
                  <View style={styles.ideaCardHeader}>
                    <View style={{ flex: 1, marginRight: 12 }}>
                      <Text style={styles.ideaTitle}>{idea.title}</Text>
                      <Text style={styles.ideaCategoryBadgeText}>
                        Categoría: {idea.category_name || "Innovación"}
                      </Text>
                    </View>
                    <View style={idea.live_url ? [styles.ideaTypeBadge, { backgroundColor: '#059669' }] : styles.ideaTypeBadge}>
                      <Text style={styles.ideaTypeBadgeText}>
                        {idea.live_url ? 'Demo Disponible 🚀' : 'En Desarrollo'}
                      </Text>
                    </View>
                  </View>

                  <Text style={styles.ideaDesc}>{idea.description}</Text>

                  {idea.problem_document ? (
                    <View style={styles.ideaVisionBox}>
                      <Text style={styles.ideaVisionHeading}>Objetivo & Visión Técnica:</Text>
                      <Text style={styles.ideaVisionText} numberOfLines={2}>{idea.problem_document}</Text>
                    </View>
                  ) : null}

                  <View style={styles.ideaCardFooter}>
                    <TouchableOpacity
                      style={[styles.voteIdeaBtn, votedItems.includes(idea.id) && styles.voteIdeaBtnVoted]}
                      onPress={(e) => {
                        e.stopPropagation && e.stopPropagation();
                        handleVote(idea.id);
                      }}
                    >
                      <Text style={styles.voteIdeaBtnText}>
                        {votedItems.includes(idea.id) ? '⭐ Valorado' : '⭐ Valorar'} ({idea.votes_count || 0})
                      </Text>
                    </TouchableOpacity>

                    {idea.live_url && idea.live_url.trim().length > 0 ? (
                      <TouchableOpacity
                        style={[styles.voteIdeaBtn, { backgroundColor: '#059669', borderColor: '#10b981' }]}
                        onPress={(e) => {
                          e.stopPropagation && e.stopPropagation();
                          openSafeUrl(idea.live_url);
                        }}
                      >
                        <Text style={[styles.voteIdeaBtnText, { color: '#ffffff' }]}>🌐 Visitar Demo ↗</Text>
                      </TouchableOpacity>
                    ) : null}

                    {idea.repository_url && idea.repository_url.trim().length > 0 ? (
                      <TouchableOpacity
                        style={[styles.voteIdeaBtn, { backgroundColor: '#334155', borderColor: '#475569' }]}
                        onPress={(e) => {
                          e.stopPropagation && e.stopPropagation();
                          openSafeUrl(idea.repository_url);
                        }}
                      >
                        <Text style={[styles.voteIdeaBtnText, { color: '#e2e8f0' }]}>💻 GitHub / Roadmap ↗</Text>
                      </TouchableOpacity>
                    ) : null}

                    {idea.architecture_image_url && idea.architecture_image_url.trim().length > 0 ? (
                      <TouchableOpacity
                        style={[styles.voteIdeaBtn, { backgroundColor: '#0284c7', borderColor: '#38bdf8' }]}
                        onPress={(e) => {
                          e.stopPropagation && e.stopPropagation();
                          openSafeUrl(idea.architecture_image_url);
                        }}
                      >
                        <Text style={[styles.voteIdeaBtnText, { color: '#ffffff' }]}>📐 Diagrama Arq. ↗</Text>
                      </TouchableOpacity>
                    ) : null}

                    <View style={[styles.commentIdeaBtn, { backgroundColor: '#1e3a5f', marginLeft: 'auto' }]}>
                      <Text style={styles.commentIdeaBtnText}>Ver detalles completos →</Text>
                    </View>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>

        {/* PUNTO OCULTO DE ACCESO AL PANEL DE ADMINISTRADOR */}
        <TouchableOpacity
          style={styles.hiddenAdminDot}
          onPress={() => {
            setShowAdminModal(true);
            if (token) {
              fetchAdminProjects();
              fetchAdminMessages();
            }
          }}
          activeOpacity={0.4}
        />

        <View style={styles.backendNoticeBar}>
          <Text style={styles.backendNoticeText}>
            Este portfolio puede actualizarse con nuevos proyectos, a la siguiente puede que encuentres cosas nuevas
          </Text>
        </View>

      </ScrollView>

      {/* ========================================================================= */}
      {/* MODAL: DETALLES DE PROYECTO O IDEA DE DESARROLLO                          */}
      {/* ========================================================================= */}
      {selectedItem && (
        <Modal animationType="fade" transparent={true} visible={true} onRequestClose={() => setSelectedItem(null)}>
          <View style={styles.modalBackdrop}>
            <View style={styles.modalBox}>
              <ScrollView contentContainerStyle={{ padding: 24 }}>
                <View style={styles.modalTopNav}>
                  <View style={styles.modalBadgeRow}>
                    <View style={styles.modalItemCategoryBadge}>
                      <Text style={styles.modalItemCategoryBadgeText}>
                        {selectedItem.is_idea ? "Idea de Desarrollo" : (selectedItem.category_name || "Proyecto")}
                      </Text>
                    </View>
                    {selectedItem.is_idea ? (
                      <View style={[styles.modalItemCategoryBadge, { backgroundColor: '#3b82f6' }]}>
                        <Text style={styles.modalItemCategoryBadgeText}>En Fase de Diseño</Text>
                      </View>
                    ) : null}
                  </View>

                  <TouchableOpacity onPress={() => setSelectedItem(null)} style={styles.closeBtnCircle}>
                    <Text style={{ color: '#fff', fontSize: 16, fontWeight: 'bold' }}>✕</Text>
                  </TouchableOpacity>
                </View>

                <Text style={styles.modalItemTitle}>{selectedItem.title}</Text>

                {(selectedItem.image_url || selectedItem.media?.[0]?.file_path) ? (
                  <Image
                    source={{
                      uri: selectedItem.image_url && selectedItem.image_url.trim().length > 0
                        ? selectedItem.image_url
                        : selectedItem.media && selectedItem.media.length > 0 && selectedItem.media[0].file_path.startsWith('http')
                          ? selectedItem.media[0].file_path
                          : `${API_URL}${selectedItem.media?.[0]?.file_path || ''}`
                    }}
                    style={styles.modalBannerImg}
                    resizeMode="cover"
                  />
                ) : null}

                <Text style={styles.modalContentHeading}>Descripción</Text>
                <Text style={styles.modalBodyParagraph}>{selectedItem.description}</Text>

                {selectedItem.problem_document ? (
                  <View style={styles.problemDocCard}>
                    <Text style={styles.problemDocHeading}>
                      {selectedItem.is_idea ? "Visión y Propuesta Técnica" : "Análisis del Problema & Solución"}
                    </Text>
                    <Text style={styles.problemDocBody}>{selectedItem.problem_document}</Text>
                  </View>
                ) : null}

                {selectedItem.architecture_image_url ? (
                  <View style={{ marginTop: 16 }}>
                    <Text style={styles.modalContentHeading}>Diagrama de Arquitectura</Text>
                    <Image
                      source={{ uri: selectedItem.architecture_image_url.startsWith('http') ? selectedItem.architecture_image_url : `${API_URL}${selectedItem.architecture_image_url}` }}
                      style={[styles.modalBannerImg, { resizeMode: 'contain', backgroundColor: '#0f172a' }]}
                    />
                  </View>
                ) : null}

                {selectedItem.lessons_learned ? (
                  <View style={styles.problemDocCard}>
                    <Text style={styles.problemDocHeading}>Retos y Aprendizaje</Text>
                    <Text style={styles.problemDocBody}>{selectedItem.lessons_learned}</Text>
                  </View>
                ) : null}

                <View style={styles.modalInteractBar}>
                  {selectedItem.live_url ? (
                    <TouchableOpacity
                      style={[styles.repoBtn, { backgroundColor: '#10b981', borderColor: '#059669' }]}
                      onPress={() => Linking.openURL(selectedItem.live_url)}
                    >
                      <Text style={[styles.repoBtnText, { color: '#0f172a' }]}>Visitar Proyecto en Vivo</Text>
                    </TouchableOpacity>
                  ) : (
                    <View style={[styles.repoBtn, { backgroundColor: '#334155', borderColor: '#475569' }]}>
                      <Text style={[styles.repoBtnText, { color: '#94a3b8' }]}>En desarrollo activo</Text>
                    </View>
                  )}

                  {selectedItem.repository_url ? (
                    <TouchableOpacity
                      style={styles.repoBtn}
                      onPress={() => Linking.openURL(selectedItem.repository_url)}
                    >
                      <Text style={styles.repoBtnText}>Ver Repositorio en GitHub</Text>
                    </TouchableOpacity>
                  ) : null}

                  <TouchableOpacity
                    style={[styles.voteModalBtn, votedItems.includes(selectedItem.id) && { opacity: 0.55 }]}
                    onPress={() => handleVote(selectedItem.id)}
                  >
                    <Text style={styles.voteModalBtnText}>
                      {votedItems.includes(selectedItem.id) ? 'Valorado' : 'Valorar'} ({selectedItem.votes_count || 0})
                    </Text>
                  </TouchableOpacity>
                </View>

                {/* COMENTARIOS PÚBLICOS */}
                <View style={styles.dividerLine} />
                <Text style={styles.modalContentHeading}>
                  Comentarios y Feedback ({selectedItem.comments?.length || 0})
                </Text>

                <View style={styles.commentsContainer}>
                  {(!selectedItem.comments || selectedItem.comments.length === 0) ? (
                    <Text style={styles.noCommentsNotice}>No hay comentarios aún. Deja tu mensaje de apoyo o recomendación técnica.</Text>
                  ) : (
                    selectedItem.comments.map((c, i) => (
                      <View key={i} style={styles.commentItemCard}>
                        <Text style={styles.commentAuthorName}>{c.author}</Text>
                        <Text style={styles.commentContentText}>{c.content}</Text>
                      </View>
                    ))
                  )}
                </View>

                {/* FORMULARIO COMENTARIO */}
                <View style={styles.commentFormCard}>
                  <Text style={styles.commentFormTitle}>Agregar Comentario / Sugerencia</Text>
                  <TextInput
                    placeholder="Tu Nombre o Empresa"
                    placeholderTextColor="#64748b"
                    value={commentAuthor}
                    onChangeText={setCommentAuthor}
                    style={styles.formInput}
                  />
                  <TextInput
                    placeholder="Escribe tu comentario o valoración técnica..."
                    placeholderTextColor="#64748b"
                    value={commentText}
                    onChangeText={setCommentText}
                    multiline
                    style={[styles.formInput, { height: 75 }]}
                  />
                  <TouchableOpacity style={styles.submitCommentBtn} onPress={handleComment}>
                    <Text style={styles.submitCommentBtnText}>Publicar Comentario</Text>
                  </TouchableOpacity>
                </View>

                {/* MENSAJE PRIVADO */}
                <View style={[styles.commentFormCard, { marginTop: 16 }]}>
                  <Text style={styles.commentFormTitle}>Contactar Directamente sobre este proyecto</Text>
                  <View style={{ backgroundColor: '#0f172a', padding: 8, borderRadius: 6, marginBottom: 8 }}>
                    <Text style={{ color: '#38bdf8', fontSize: 12 }}>📌 Proyecto: {selectedItem.title}</Text>
                  </View>
                  <TextInput
                    placeholder="Tu Correo Electrónico"
                    placeholderTextColor="#64748b"
                    value={msgEmail}
                    onChangeText={setMsgEmail}
                    style={styles.formInput}
                  />
                  <TextInput
                    placeholder="Escribe un mensaje privado para Carlos..."
                    placeholderTextColor="#64748b"
                    value={msgText}
                    onChangeText={setMsgText}
                    multiline
                    style={[styles.formInput, { height: 70 }]}
                  />
                  <TouchableOpacity style={styles.submitPrivateMsgBtn} onPress={handlePrivateMsg}>
                    <Text style={styles.submitPrivateMsgBtnText}>Enviar Mensaje al Desarrollador</Text>
                  </TouchableOpacity>
                </View>
              </ScrollView>
            </View>
          </View>
        </Modal>
      )}

      {/* ========================================================================= */}
      {/* MODAL: PANEL DE CONTROL ADMINISTRADOR                                     */}
      {/* ========================================================================= */}
      {showAdminModal && (
        <Modal animationType="slide" transparent={true} visible={true} onRequestClose={() => setShowAdminModal(false)}>
          <View style={styles.modalBackdrop}>
            <View style={[styles.modalBox, { maxWidth: 900 }]}>
              <View style={styles.adminModalHeader}>
                <View style={styles.modalTopNav}>
                  <Text style={styles.adminModalHeading}>Panel de Control del Desarrollador</Text>
                  <TouchableOpacity onPress={() => setShowAdminModal(false)} style={styles.closeBtnCircle}>
                    <Text style={{ color: '#fff', fontSize: 16, fontWeight: 'bold' }}>✕</Text>
                  </TouchableOpacity>
                </View>
              </View>

              {!token ? (
                <View style={{ padding: 28 }}>
                  <Text style={{ color: '#94a3b8', marginBottom: 18, fontSize: 14 }}>
                    Ingresa tus credenciales administrativas para gestionar proyectos, ideas, perfil, foto de cartelera y mensajes.
                  </Text>
                  <Text style={{ color: '#cbd5e1', marginBottom: 6, fontSize: 13 }}>Usuario:</Text>
                  <TextInput
                    placeholder="Usuario"
                    placeholderTextColor="#64748b"
                    value={username}
                    onChangeText={setUsername}
                    style={styles.formInput}
                  />
                  <Text style={{ color: '#cbd5e1', marginBottom: 6, fontSize: 13 }}>Contraseña:</Text>
                  <TextInput
                    placeholder="Contraseña"
                    secureTextEntry
                    placeholderTextColor="#64748b"
                    value={password}
                    onChangeText={setPassword}
                    style={styles.formInput}
                  />
                  <TouchableOpacity style={styles.loginActionBtn} onPress={handleLogin}>
                    <Text style={styles.loginActionBtnText}>Iniciar Sesión Administrativa</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <View style={{ flex: 1 }}>
                  {/* TABS DE GESTIÓN */}
                  <View style={styles.adminTabsNavbar}>
                    <TouchableOpacity
                      style={[styles.adminTabButton, adminTab === 'projects' && styles.adminTabButtonActive]}
                      onPress={() => { setAdminTab('projects'); fetchAdminProjects(); }}
                    >
                      <Text style={[styles.adminTabButtonText, adminTab === 'projects' && styles.adminTabButtonTextActive]}>
                        Proyectos ({adminRealProjects.length})
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[styles.adminTabButton, adminTab === 'ideas' && styles.adminTabButtonActive]}
                      onPress={() => { setAdminTab('ideas'); fetchAdminProjects(); }}
                    >
                      <Text style={[styles.adminTabButtonText, adminTab === 'ideas' && styles.adminTabButtonTextActive]}>
                        Ideas de Desarrollo ({adminIdeaProjects.length})
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[styles.adminTabButton, adminTab === 'profile' && styles.adminTabButtonActive]}
                      onPress={() => setAdminTab('profile')}
                    >
                      <Text style={[styles.adminTabButtonText, adminTab === 'profile' && styles.adminTabButtonTextActive]}>
                        Perfil & Cartelera
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[styles.adminTabButton, adminTab === 'categories' && styles.adminTabButtonActive]}
                      onPress={() => setAdminTab('categories')}
                    >
                      <Text style={[styles.adminTabButtonText, adminTab === 'categories' && styles.adminTabButtonTextActive]}>
                        Categorías ({categories.length})
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[styles.adminTabButton, adminTab === 'messages' && styles.adminTabButtonActive]}
                      onPress={() => { setAdminTab('messages'); fetchAdminMessages(); }}
                    >
                      <Text style={[styles.adminTabButtonText, adminTab === 'messages' && styles.adminTabButtonTextActive]}>
                        Mensajes ({messages.length})
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.adminLogoutButton} onPress={() => setToken(null)}>
                      <Text style={{ color: '#ef4444', fontSize: 12, fontWeight: 'bold' }}>Cerrar Sesión</Text>
                    </TouchableOpacity>
                  </View>

                  <ScrollView contentContainerStyle={{ padding: 22 }}>

                    {/* ================================================================= */}
                    {/* TAB: GESTIÓN DE PROYECTOS */}
                    {/* ================================================================= */}
                    {/* TAB: GESTIÓN DE PROYECTOS REALES                                  */}
                    {/* ================================================================= */}
                    {adminTab === 'projects' && (
                      <View>
                        {editingItem && !editingItem.is_idea ? (
                          <View style={styles.editCardHighlight}>
                            <Text style={styles.adminFormHeading}>✏️ Editando Proyecto: {editingItem.title}</Text>
                            <TextInput placeholder="Título del Proyecto" placeholderTextColor="#64748b" value={editItemTitle} onChangeText={setEditItemTitle} style={styles.formInput} />
                            <TextInput placeholder="Descripción" placeholderTextColor="#64748b" value={editItemDesc} onChangeText={setEditItemDesc} multiline style={[styles.formInput, { height: 70 }]} />
                            <TextInput placeholder="URL Repositorio (GitHub)" placeholderTextColor="#64748b" value={editItemRepo} onChangeText={setEditItemRepo} style={styles.formInput} />
                            <TextInput placeholder="URL Proyecto en Vivo (Live URL)" placeholderTextColor="#64748b" value={editItemLiveUrl} onChangeText={setEditItemLiveUrl} style={styles.formInput} />
                            <TextInput placeholder="URL Imagen del Proyecto" placeholderTextColor="#64748b" value={editItemImageUrl} onChangeText={setEditItemImageUrl} style={styles.formInput} />
                            <TextInput placeholder="Análisis del Problema" placeholderTextColor="#64748b" value={editItemDoc} onChangeText={setEditItemDoc} multiline style={[styles.formInput, { height: 70 }]} />
                            <TextInput placeholder="Diagrama Arquitectura (URL)" placeholderTextColor="#64748b" value={editItemArchitecture} onChangeText={setEditItemArchitecture} style={styles.formInput} />
                            <TextInput placeholder="Retos y Aprendizaje" placeholderTextColor="#64748b" value={editItemLessons} onChangeText={setEditItemLessons} multiline style={[styles.formInput, { height: 70 }]} />

                            <Text style={{ color: '#cbd5e1', fontSize: 12, marginBottom: 6, marginTop: 4 }}>Categoría / Etiqueta:</Text>
                            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
                              {categories.map(cat => (
                                <TouchableOpacity
                                  key={cat.id}
                                  style={[styles.categoryPillBtn, editItemCatId === cat.id && styles.categoryPillBtnActive, { marginRight: 8, marginVertical: 2 }]}
                                  onPress={() => setEditItemCatId(cat.id)}
                                >
                                  <Text style={[styles.categoryPillText, editItemCatId === cat.id && styles.categoryPillTextActive]}>
                                    {cat.name}
                                  </Text>
                                </TouchableOpacity>
                              ))}
                            </ScrollView>

                            <TouchableOpacity
                              style={[styles.availabilityCardToggle, { backgroundColor: editItemIsIdea ? '#1e3a5f' : '#059669', marginTop: 8 }]}
                              onPress={() => setEditItemIsIdea(!editItemIsIdea)}
                            >
                              <Text style={{ color: '#ffffff', fontWeight: 'bold', fontSize: 12 }}>
                                Fase Actual: {editItemIsIdea ? "💡 Idea de Desarrollo" : "🚀 Proyecto Terminado"} (Clic para cambiar)
                              </Text>
                            </TouchableOpacity>

                            <View style={{ flexDirection: 'row', gap: 10, marginTop: 10 }}>
                              <TouchableOpacity style={[styles.saveFormBtn, { flex: 1 }]} onPress={handleSaveEdit}>
                                <Text style={styles.saveFormBtnText}>Guardar Cambios</Text>
                              </TouchableOpacity>
                              <TouchableOpacity style={[styles.cancelBtn, { flex: 1 }]} onPress={() => setEditingItem(null)}>
                                <Text style={styles.cancelBtnText}>Cancelar</Text>
                              </TouchableOpacity>
                            </View>
                          </View>
                        ) : (
                          <View>
                            <Text style={styles.adminFormHeading}>Publicar Nuevo Proyecto Terminado</Text>
                            <TextInput placeholder="Título del Proyecto" placeholderTextColor="#64748b" value={newTitle} onChangeText={setNewTitle} style={styles.formInput} />
                            <TextInput placeholder="Descripción" placeholderTextColor="#64748b" value={newDesc} onChangeText={setNewDesc} multiline style={[styles.formInput, { height: 60 }]} />
                            <TextInput placeholder="URL Repositorio (GitHub)" placeholderTextColor="#64748b" value={newRepo} onChangeText={setNewRepo} style={styles.formInput} />
                            <TextInput placeholder="URL Proyecto en Vivo (Live URL)" placeholderTextColor="#64748b" value={newLiveUrl} onChangeText={setNewLiveUrl} style={styles.formInput} />
                            <TextInput placeholder="URL Imagen" placeholderTextColor="#64748b" value={newImageUrl} onChangeText={setNewImageUrl} style={styles.formInput} />
                            <TextInput placeholder="Análisis del Problema & Solución" placeholderTextColor="#64748b" value={newDoc} onChangeText={setNewDoc} multiline style={[styles.formInput, { height: 60 }]} />
                            <TextInput placeholder="Diagrama Arquitectura (URL)" placeholderTextColor="#64748b" value={newArchitecture} onChangeText={setNewArchitecture} style={styles.formInput} />
                            <TextInput placeholder="Retos y Lecciones Aprendidas" placeholderTextColor="#64748b" value={newLessons} onChangeText={setNewLessons} multiline style={[styles.formInput, { height: 60 }]} />
                            
                            <Text style={{ color: '#cbd5e1', fontSize: 12, marginBottom: 6, marginTop: 4 }}>Categoría / Etiqueta:</Text>
                            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
                              {categories.map(cat => (
                                <TouchableOpacity
                                  key={cat.id}
                                  style={[styles.categoryPillBtn, newCatId === cat.id && styles.categoryPillBtnActive, { marginRight: 8, marginVertical: 2 }]}
                                  onPress={() => setNewCatId(cat.id)}
                                >
                                  <Text style={[styles.categoryPillText, newCatId === cat.id && styles.categoryPillTextActive]}>
                                    {cat.name}
                                  </Text>
                                </TouchableOpacity>
                              ))}
                            </ScrollView>
                            <TouchableOpacity style={styles.saveFormBtn} onPress={handleCreateProject}>
                              <Text style={styles.saveFormBtnText}>Guardar Proyecto en Base de Datos</Text>
                            </TouchableOpacity>
                          </View>
                        )}

                        <View style={styles.dividerLine} />
                        <Text style={styles.adminFormHeading}>Proyectos Registrados ({adminRealProjects.length})</Text>
                        {adminRealProjects.map(p => (
                          <View key={p.id} style={styles.adminItemRow}>
                            <View style={{ flex: 1 }}>
                              <Text style={{ color: '#f8fafc', fontWeight: 'bold' }}>{p.title}</Text>
                              <Text style={{ color: '#94a3b8', fontSize: 12 }}>
                                Votos: {p.votes_count || 0} | Comentarios: {p.comments?.length || 0}
                              </Text>
                            </View>
                            <TouchableOpacity
                              style={[styles.statusToggleBadge, { backgroundColor: p.is_active ? '#10b981' : '#64748b' }]}
                              onPress={() => handleToggleProjectStatus(p.id, p.is_active)}
                            >
                              <Text style={{ color: '#0f172a', fontWeight: 'bold', fontSize: 11 }}>
                                {p.is_active ? "VISIBLE" : "OCULTO"}
                              </Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={styles.editRowBtn} onPress={() => handleStartEdit(p)}>
                              <Text style={{ color: '#38bdf8', fontWeight: 'bold', fontSize: 12 }}>Editar</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={styles.deleteRowBtn} onPress={() => handleDeleteProject(p.id)}>
                              <Text style={{ color: '#ef4444', fontWeight: 'bold', fontSize: 12 }}>Eliminar</Text>
                            </TouchableOpacity>
                          </View>
                        ))}
                      </View>
                    )}

                    {/* ================================================================= */}
                    {/* TAB: GESTIÓN DE IDEAS DE DESARROLLO (CORREGIDO Y RESTAURADO)       */}
                    {/* ================================================================= */}
                    {adminTab === 'ideas' && (
                      <View>
                        {editingItem && editingItem.is_idea ? (
                          /* Formulario de Edición de Idea */
                          <View style={styles.editCardHighlight}>
                            <Text style={styles.adminFormHeading}>✏️ Editando Idea: {editingItem.title}</Text>
                            <TextInput placeholder="Título de la Idea" placeholderTextColor="#64748b" value={editItemTitle} onChangeText={setEditItemTitle} style={styles.formInput} />
                            <TextInput placeholder="Descripción de la Idea" placeholderTextColor="#64748b" value={editItemDesc} onChangeText={setEditItemDesc} multiline style={[styles.formInput, { height: 70 }]} />
                            <TextInput placeholder="URL Repositorio o Roadmap" placeholderTextColor="#64748b" value={editItemRepo} onChangeText={setEditItemRepo} style={styles.formInput} />
                            <TextInput placeholder="URL de Demo o Beta en Vivo" placeholderTextColor="#64748b" value={editItemLiveUrl} onChangeText={setEditItemLiveUrl} style={styles.formInput} />
                            <TextInput placeholder="URL Imagen de la Idea" placeholderTextColor="#64748b" value={editItemImageUrl} onChangeText={setEditItemImageUrl} style={styles.formInput} />
                            <TextInput placeholder="Visión Técnica / Problema" placeholderTextColor="#64748b" value={editItemDoc} onChangeText={setEditItemDoc} multiline style={[styles.formInput, { height: 70 }]} />

                            <Text style={{ color: '#cbd5e1', fontSize: 12, marginBottom: 6, marginTop: 4 }}>Categoría / Etiqueta de la Idea:</Text>
                            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
                              {categories.map(cat => (
                                <TouchableOpacity
                                  key={cat.id}
                                  style={[styles.categoryPillBtn, editItemCatId === cat.id && styles.categoryPillBtnActive, { marginRight: 8, marginVertical: 2 }]}
                                  onPress={() => setEditItemCatId(cat.id)}
                                >
                                  <Text style={[styles.categoryPillText, editItemCatId === cat.id && styles.categoryPillTextActive]}>
                                    {cat.name}
                                  </Text>
                                </TouchableOpacity>
                              ))}
                            </ScrollView>

                            <TouchableOpacity
                              style={[styles.availabilityCardToggle, { backgroundColor: editItemIsIdea ? '#1e3a5f' : '#059669', marginTop: 8 }]}
                              onPress={() => setEditItemIsIdea(!editItemIsIdea)}
                            >
                              <Text style={{ color: '#ffffff', fontWeight: 'bold', fontSize: 12 }}>
                                Fase Actual: {editItemIsIdea ? "💡 Idea de Desarrollo" : "🚀 Proyecto Terminado"} (Clic para cambiar)
                              </Text>
                            </TouchableOpacity>

                            <View style={{ flexDirection: 'row', gap: 10, marginTop: 10 }}>
                              <TouchableOpacity style={[styles.saveFormBtn, { flex: 1 }]} onPress={handleSaveEdit}>
                                <Text style={styles.saveFormBtnText}>Guardar Cambios</Text>
                              </TouchableOpacity>
                              <TouchableOpacity style={[styles.cancelBtn, { flex: 1 }]} onPress={() => setEditingItem(null)}>
                                <Text style={styles.cancelBtnText}>Cancelar</Text>
                              </TouchableOpacity>
                            </View>
                          </View>
                        ) : (
                          /* Formulario de Creación de Nueva Idea */
                          <View>
                            <Text style={styles.adminFormHeading}>Publicar Nueva Idea de Desarrollo</Text>
                            <TextInput placeholder="Título de la Idea" placeholderTextColor="#64748b" value={newIdeaTitle} onChangeText={setNewIdeaTitle} style={styles.formInput} />
                            <TextInput placeholder="Descripción detallada de la propuesta" placeholderTextColor="#64748b" value={newIdeaDesc} onChangeText={setNewIdeaDesc} multiline style={[styles.formInput, { height: 60 }]} />
                            <TextInput placeholder="Visión técnica o problema a resolver" placeholderTextColor="#64748b" value={newIdeaDoc} onChangeText={setNewIdeaDoc} multiline style={[styles.formInput, { height: 60 }]} />
                            <TextInput placeholder="URL Repositorio o Roadmap (Opcional)" placeholderTextColor="#64748b" value={newIdeaRepo} onChangeText={setNewIdeaRepo} style={styles.formInput} />
                            <TextInput placeholder="URL de Demo o Beta en Vivo (Opcional)" placeholderTextColor="#64748b" value={newIdeaLiveUrl} onChangeText={setNewIdeaLiveUrl} style={styles.formInput} />
                            <TextInput placeholder="URL Imagen de la Idea (Opcional)" placeholderTextColor="#64748b" value={newIdeaImageUrl} onChangeText={setNewIdeaImageUrl} style={styles.formInput} />

                            <Text style={{ color: '#cbd5e1', fontSize: 12, marginBottom: 6, marginTop: 4 }}>Categoría / Etiqueta de la Idea:</Text>
                            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
                              {categories.map(cat => (
                                <TouchableOpacity
                                  key={cat.id}
                                  style={[styles.categoryPillBtn, newIdeaCatId === cat.id && styles.categoryPillBtnActive, { marginRight: 8, marginVertical: 2 }]}
                                  onPress={() => setNewIdeaCatId(cat.id)}
                                >
                                  <Text style={[styles.categoryPillText, newIdeaCatId === cat.id && styles.categoryPillTextActive]}>
                                    {cat.name}
                                  </Text>
                                </TouchableOpacity>
                              ))}
                            </ScrollView>

                            {/* BOTÓN CONECTADO A handleCreateIdea */}
                            <TouchableOpacity style={styles.saveFormBtn} onPress={handleCreateIdea}>
                              <Text style={styles.saveFormBtnText}>Guardar Idea en el Laboratorio</Text>
                            </TouchableOpacity>
                          </View>
                        )}

                        <View style={styles.dividerLine} />
                        <Text style={styles.adminFormHeading}>
                          Ideas de Desarrollo Registradas ({adminIdeaProjects.length})
                        </Text>

                        {adminIdeaProjects.length === 0 ? (
                          <Text style={{ color: '#94a3b8', fontStyle: 'italic', marginVertical: 10 }}>
                            No hay ideas registradas actualmente en la base de datos.
                          </Text>
                        ) : (
                          adminIdeaProjects.map(i => (
                            <View key={i.id} style={styles.adminItemRow}>
                              <View style={{ flex: 1 }}>
                                <Text style={{ color: '#f8fafc', fontWeight: 'bold' }}>{i.title}</Text>
                                <Text style={{ color: '#94a3b8', fontSize: 12 }}>
                                  Valoraciones: {i.votes_count || 0} | Comentarios: {i.comments?.length || 0}
                                </Text>
                              </View>
                              <TouchableOpacity
                                style={[styles.statusToggleBadge, { backgroundColor: i.is_active ? '#10b981' : '#64748b' }]}
                                onPress={() => handleToggleProjectStatus(i.id, i.is_active)}
                              >
                                <Text style={{ color: '#0f172a', fontWeight: 'bold', fontSize: 11 }}>
                                  {i.is_active ? "VISIBLE" : "OCULTO"}
                                </Text>
                              </TouchableOpacity>
                              <TouchableOpacity style={styles.editRowBtn} onPress={() => handleStartEdit(i)}>
                                <Text style={{ color: '#38bdf8', fontWeight: 'bold', fontSize: 12 }}>Editar</Text>
                              </TouchableOpacity>
                              <TouchableOpacity style={styles.deleteRowBtn} onPress={() => handleDeleteProject(i.id)}>
                                <Text style={{ color: '#ef4444', fontWeight: 'bold', fontSize: 12 }}>Eliminar</Text>
                              </TouchableOpacity>
                            </View>
                          ))
                        )}
                      </View>
                    )}

                    {adminTab === 'profile' && (
                      <View>
                        <Text style={styles.adminFormHeading}>Foto de Cartelera & Perfil</Text>

                        {/* SECCIÓN FOTO Y PREVIEW */}
                        <View style={styles.avatarEditorSection}>
                          <Image
                            source={{ uri: formattedAvatar }}
                            style={styles.avatarPreviewImg}
                          />
                          <View style={{ flex: 1 }}>
                            <Text style={{ color: '#cbd5e1', fontSize: 13, marginBottom: 4 }}>
                              URL Directa de la Imagen:
                            </Text>
                            <TextInput
                              placeholder="https://ejemplo.com/tu-foto.jpg"
                              placeholderTextColor="#64748b"
                              value={editAvatarUrl}
                              onChangeText={(val) => {
                                setEditAvatarUrl(val);
                                setAvatarPreview(val);
                              }}
                              style={styles.formInput}
                            />
                            <TouchableOpacity style={styles.uploadLocalBtn} onPress={handlePickLocalImage}>
                              <Text style={styles.uploadLocalBtnText}>Subir Foto desde este Equipo</Text>
                            </TouchableOpacity>
                            {selectedAvatarFile ? (
                              <Text style={{ color: '#10b981', fontSize: 12, marginTop: 4 }}>
                                Archivo cargado: {selectedAvatarFile.name}
                              </Text>
                            ) : null}
                          </View>
                        </View>

                        <Text style={styles.adminFormHeading}>Información Profesional</Text>
                        <Text style={{ color: '#cbd5e1', fontSize: 12, marginBottom: 4 }}>Nombre Completo:</Text>
                        <TextInput placeholder="Nombre Completo" placeholderTextColor="#64748b" value={editFullName} onChangeText={setEditFullName} style={styles.formInput} />

                        <Text style={{ color: '#cbd5e1', fontSize: 12, marginBottom: 4 }}>Titular Profesional:</Text>
                        <TextInput placeholder="Titular Profesional" placeholderTextColor="#64748b" value={editHeadline} onChangeText={setEditHeadline} style={styles.formInput} />

                        <Text style={{ color: '#cbd5e1', fontSize: 12, marginBottom: 4 }}>Descripción y Propuesta de Valor (Cartelera):</Text>
                        <TextInput placeholder="Descripción amplia sobre tu experiencia y lo que puedes hacer" placeholderTextColor="#64748b" value={editBio} onChangeText={setEditBio} multiline style={[styles.formInput, { height: 90 }]} />

                        <Text style={{ color: '#cbd5e1', fontSize: 12, marginBottom: 4 }}>Trayectoria (CV):</Text>
                        <TextInput placeholder="Habla de tu trayectoria y retos" placeholderTextColor="#64748b" value={editTrajectory} onChangeText={setEditTrajectory} multiline style={[styles.formInput, { height: 90 }]} />

                        <Text style={{ color: '#cbd5e1', fontSize: 12, marginBottom: 4 }}>URL de tu CV en PDF:</Text>
                        <TextInput placeholder="/uploads/cv.pdf o https://link.com/cv.pdf" placeholderTextColor="#64748b" value={editCvUrl} onChangeText={setEditCvUrl} style={styles.formInput} />

                        <Text style={styles.adminFormHeading}>Años de Experiencia</Text>
                        <View style={{ flexDirection: 'row', gap: 12 }}>
                          <View style={{ flex: 1 }}>
                            <Text style={styles.adminFormHeading}>Año de Inicio de Carrera</Text>
                            <Text style={{ color: '#94a3b8', fontSize: 12, marginBottom: 6 }}>
                              Los años de experiencia se calcularán automáticamente en la plataforma restando el año actual menos este año.
                            </Text>
                            <TextInput
                              placeholder="2021"
                              placeholderTextColor="#64748b"
                              value={editCareerStartYear}
                              onChangeText={setEditCareerStartYear}
                              keyboardType="numeric"
                              style={styles.formInput}
                            />
                          </View>
                          <View style={{ flex: 1 }}>
                            <Text style={{ color: '#cbd5e1', fontSize: 12, marginBottom: 4 }}>Años Calculados / Fijados:</Text>
                            <TextInput
                              placeholder="5"
                              placeholderTextColor="#64748b"
                              value={editExperienceYears}
                              onChangeText={setEditExperienceYears}
                              keyboardType="numeric"
                              style={styles.formInput}
                            />
                          </View>
                        </View>

                        <Text style={styles.adminFormHeading}>Habilidades Técnicas (Skills)</Text>
                        <Text style={{ color: '#94a3b8', fontSize: 12, marginBottom: 6 }}>
                          Formato con puntuacion de dominio: <Text style={{ color: '#38bdf8', fontWeight: 'bold' }}>Nombre:Puntuacion</Text> (0-100), separados por comas.{'\n'}
                          Ejemplo: Python:95, FastAPI:90, Docker:70{'\n'}
                          Si no pones puntuacion, la habilidad aparece sin barra.
                        </Text>
                        <TextInput
                          placeholder="Python:95, FastAPI:90, Django:80, APIs REST:92, PostgreSQL:85, SQLite:88, Docker:70, Git:87"
                          placeholderTextColor="#64748b"
                          value={editSkills}
                          onChangeText={setEditSkills}
                          multiline
                          style={[styles.formInput, { height: 75 }]}
                        />

                        <Text style={{ color: '#cbd5e1', fontSize: 12, marginBottom: 4 }}>Buenas Prácticas (separadas por coma):</Text>
                        <TextInput
                          placeholder="Patrones de Diseño, Clean Architecture, CI/CD"
                          placeholderTextColor="#64748b"
                          value={editPractices}
                          onChangeText={setEditPractices}
                          multiline
                          style={[styles.formInput, { height: 50 }]}
                        />

                        <TouchableOpacity
                          style={[styles.availabilityCardToggle, { backgroundColor: editIsAvailable ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)' }]}
                          onPress={() => setEditIsAvailable(!editIsAvailable)}
                        >
                          <Text style={{ color: editIsAvailable ? '#10b981' : '#ef4444', fontWeight: 'bold', fontSize: 13 }}>
                            Estado: {editIsAvailable ? "DISPONIBLE PARA CONTRATACIÓN" : "NO DISPONIBLE ACTUALMENTE"} (Clic para cambiar)
                          </Text>
                        </TouchableOpacity>

                        <Text style={styles.adminFormHeading}>Información de Contacto</Text>
                        <TextInput placeholder="Correo de Contacto" placeholderTextColor="#64748b" value={editEmail} onChangeText={setEditEmail} style={styles.formInput} />
                        <TextInput placeholder="Teléfono" placeholderTextColor="#64748b" value={editPhone} onChangeText={setEditPhone} style={styles.formInput} />
                        <TextInput placeholder="Ubicación / País" placeholderTextColor="#64748b" value={editLocation} onChangeText={setEditLocation} style={styles.formInput} />
                        <TextInput placeholder="GitHub URL" placeholderTextColor="#64748b" value={editGithub} onChangeText={setEditGithub} style={styles.formInput} />
                        <TextInput placeholder="LinkedIn URL" placeholderTextColor="#64748b" value={editLinkedin} onChangeText={setEditLinkedin} style={styles.formInput} />

                        <TouchableOpacity style={styles.saveFormBtn} onPress={handleSaveProfile}>
                          <Text style={styles.saveFormBtnText}>Guardar Todo el Perfil en Base de Datos</Text>
                          
                        </TouchableOpacity>
                      </View>
                    )}

                    {/* ================================================================= */}
                    {/* TAB: GESTIÓN DE CATEGORÍAS                                        */}
                    {/* ================================================================= */}
                    {adminTab === 'categories' && (
                      <View>
                        <Text style={styles.adminFormHeading}>Agregar Nueva Categoría</Text>
                        <TextInput placeholder="Nombre de Categoría" placeholderTextColor="#64748b" value={newCategoryName} onChangeText={setNewCategoryName} style={styles.formInput} />
                        <TouchableOpacity style={styles.saveFormBtn} onPress={handleCreateCategory}>
                          <Text style={styles.saveFormBtnText}>Agregar Categoría</Text>
                        </TouchableOpacity>

                        <View style={styles.dividerLine} />
                        <Text style={styles.adminFormHeading}>Categorías Actuales</Text>
                        {categories.map(c => (
                          <View key={c.id} style={styles.adminItemRow}>
                            <Text style={{ color: '#f8fafc', fontWeight: 'bold' }}>{c.name}</Text>
                          </View>
                        ))}
                      </View>
                    )}

                    {/* ================================================================= */}
                    {/* TAB: MENSAJES RECIBIDOS                                           */}
                    {/* ================================================================= */}
                    {adminTab === 'messages' && (
                      <View>
                        <Text style={styles.adminFormHeading}>Mensajes Privados Recibidos</Text>
                        {messages.length === 0 ? (
                          <Text style={{ color: '#94a3b8' }}>No hay mensajes recibidos aún.</Text>
                        ) : (
                          messages.map(m => {
                            const relatedProject = adminProjects.find(p => p.id === m.project_id);
                            return (
                              <View key={m.id} style={styles.messageBoxItem}>
                                <Text style={{ color: '#38bdf8', fontWeight: 'bold' }}>De: {m.sender_email}</Text>
                                {relatedProject ? (
                                  <View style={{ backgroundColor: '#0f172a', padding: 6, borderRadius: 4, marginTop: 4 }}>
                                    <Text style={{ color: '#94a3b8', fontSize: 11 }}>📌 Sobre: {relatedProject.title}</Text>
                                  </View>
                                ) : null}
                                <Text style={{ color: '#f8fafc', marginTop: 4 }}>{m.message}</Text>
                              </View>
                            );
                          })
                        )}
                      </View>
                    )}

                  </ScrollView>
                </View>
              )}
            </View>
          </View>
        </Modal>
      )}

      {/* FOOTER */}
      <View style={styles.footerBar}>
        <Text style={styles.footerBarText}>
          © {currentYear} {profile?.full_name || "Carlos Andrés Corrales Díaz"}. Arquitectura Backend con Python y FastAPI.

        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#090d16',
  },
  toast: {
    position: 'absolute',
    top: 20,
    alignSelf: 'center',
    backgroundColor: '#1e293b',
    borderWidth: 1,
    borderColor: '#38bdf8',
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: 8,
    zIndex: 99999,

  },
  // TARJETA PANORÁMICA DE ANCHO AMPLIO (STACK TECNOLÓGICO)
  // TARJETA PANORÁMICA EXPANDIDA AL 100%
  portfolioTechFullCard: {
    width: '100%',
    alignSelf: 'stretch', // Fuerza a ocupar todo el espacio horizontal disponible
    backgroundColor: '#0f172a', // Mismo tono de fondo de la sección de habilidades
    borderRadius: 14,
    padding: 24,
    borderWidth: 1,
    borderColor: '#1e293b',
    marginTop: 20,
    marginBottom: 36,
  },
  portfolioTechHeader: {
    marginBottom: 20,
    alignItems: 'flex-start',
  },
  techBadgePill: {
    backgroundColor: 'rgba(56, 189, 248, 0.1)',
    borderWidth: 1,
    borderColor: '#38bdf8',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 4,
    marginBottom: 8,
  },
  techBadgePillText: {
    color: '#38bdf8',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0.8,
  },
  portfolioTechTitle: {
    color: '#f8fafc',
    fontSize: 20,
    fontWeight: 'bold',
  },
  portfolioTechSubtitle: {
    color: '#64748b',
    fontSize: 13,
    marginTop: 4,
  },
  portfolioTechGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
    justifyContent: 'space-between',
  },
  techSpecBox: {
    flex: 1,
    minWidth: 260,
    backgroundColor: '#1e293b',
    padding: 18,
    borderRadius: 8,
    borderLeftWidth: 3,
    borderLeftColor: '#38bdf8',
  },
  techSpecCategory: {
    color: '#38bdf8',
    fontSize: 11,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  techSpecMain: {
    color: '#f8fafc',
    fontSize: 15,
    fontWeight: 'bold',
    marginBottom: 6,
  },
  techSpecDesc: {
    color: '#94a3b8',
    fontSize: 12,
    lineHeight: 18,
  },

  toastText: {
    color: '#38bdf8',
    fontWeight: 'bold',
    fontSize: 14,
  },

  csvActionButton: {
    marginTop: 10,
    backgroundColor: '#1e293b',
    borderWidth: 1,
    borderColor: '#10b981',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 8,
    width: '100%', // Ocupa todo el ancho de la columna izquierda para alinearse con la foto
    alignItems: 'center',
    justifyContent: 'center',
  },
  platformBadge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    borderWidth: 1,
    borderColor: '#10b981',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
    marginBottom: 8,
  },
  platformBadgeText: {
    color: '#10b981',
    fontSize: 10,
    fontWeight: 'bold',
  },
  csvButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10, // Espaciado consistente entre ícono y texto
  },
  csvIconImage: {
    width: 20,
    height: 20,
    resizeMode: 'contain', // Mantiene la relación de aspecto sin distorsionar la imagen
  },
  csvActionButtonText: {
    color: '#10b981',
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.3,
  },

  navbar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#0f172a',
    borderBottomWidth: 1,
    borderBottomColor: '#1e293b',
    gap: 8,
  },
  brandContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  brandBadge: {
    width: 38,
    height: 38,
    borderRadius: 8,
    backgroundColor: '#1e293b',
    borderWidth: 1,
    borderColor: '#38bdf8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandBadgeText: {
    color: '#38bdf8',
    fontWeight: '900',
    fontSize: 14,
  },
  brandTitle: {
    color: '#f8fafc',
    fontSize: 14,
    fontWeight: 'bold',
    letterSpacing: 0.3,
    flexShrink: 1,
  },
  statusIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 2,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusText: {
    color: '#94a3b8',
    fontSize: 12,
  },
  navLinks: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  socialNavBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    backgroundColor: '#1e293b',
    borderWidth: 1,
    borderColor: '#334155',
  },
  socialNavBtnText: {
    color: '#cbd5e1',
    fontSize: 11,
    fontWeight: '600',
  },
  adminKeyBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 6,
    backgroundColor: '#0284c7',
  },
  adminKeyText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: 'bold',
  },

  scrollContent: {
    paddingHorizontal: 24,   // Padding lateral adecuado sin ser excesivo
    paddingBottom: 60,
    maxWidth: 1600,          // <--- AUMENTAMOS DE 1280 A 1600px PARA ABRIR LA VISTA EN PC
    alignSelf: 'center',
    width: '96%',            // <--- APROVECHA EL 96% DEL ANCHO DE PANTALLA EN CUALQUIER RESOLUCIÓN
    alignItems: 'center',
  },

  // =========================================================================
  // ESTILOS CARTELERA / BILLBOARD HEADER
  // =========================================================================
  billboardContainer: {
    marginTop: 20,
    marginBottom: 32,
    backgroundColor: '#0f172a',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#1e293b',
    padding: 20, // Padding equilibrado
    width: '100%',
    overflow: 'hidden',
  },
  billboardGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 24,
    alignItems: 'center', // Centra la foto y los detalles
    justifyContent: 'center', // Evita que se recuesten a la izquierda
  },

  // COLUMNA DE LA FOTO Y BOTÓN CSV
  billboardPosterCol: {
    width: '100%',
    maxWidth: 320, // Limitamos el ancho para que en móviles no se deforme
    alignSelf: 'center',
    alignItems: 'center',
  },
  billboardPosterFrame: {
    width: '100%',
    height: 380, // Altura óptima para mostrar rostro y contexto
    borderRadius: 14,
    overflow: 'hidden',
    backgroundColor: '#1e293b',
    position: 'relative',
    borderWidth: 1,
    borderColor: '#334155',
  },
  billboardPosterImage: {
    width: '100%',
    height: '100%',
  },
  billboardPosterOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(15, 23, 42, 0.90)',
    padding: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(51, 65, 85, 0.6)',
    alignItems: 'center',
  },
  posterNameText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  posterRoleText: {
    color: '#38bdf8',
    fontSize: 11,
    fontWeight: '600',
    marginTop: 2,
    textAlign: 'center',
  },
  locationPill: {
    marginTop: 6,
    backgroundColor: '#1e293b',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
    alignSelf: 'center',
  },
  locationPillText: {
    color: '#94a3b8',
    fontSize: 10,
    textAlign: 'center',
  },

  billboardDetailsCol: {
    flex: 2.4,
    minWidth: 260,
  },
  sectionPillTag: {
    alignSelf: 'flex-start',
    backgroundColor: '#1e293b',
    borderWidth: 1,
    borderColor: '#38bdf8',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 4,
    marginBottom: 12,
  },
  sectionPillTagText: {
    color: '#38bdf8',
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  billboardMainTitle: {
    color: '#f8fafc',
    fontSize: 26,
    fontWeight: '900',
    lineHeight: 34,
    marginBottom: 12,
  },
  billboardBioText: {
    color: '#94a3b8',
    fontSize: 14,
    lineHeight: 22,
    marginBottom: 18,
  },
  trajectoryBox: {
    backgroundColor: '#0f172a',
    padding: 16,
    borderRadius: 8,
    borderLeftWidth: 3,
    borderLeftColor: '#38bdf8',
    marginBottom: 20,
  },
  experienceMetricCard: {
    backgroundColor: '#131d31',
    borderRadius: 12,
    padding: 18,
    borderWidth: 1,
    borderColor: '#1e293b',
    marginBottom: 20,
  },
  experienceMetricHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  experienceNumber: {
    color: '#38bdf8',
    fontSize: 42,
    fontWeight: '900',
    lineHeight: 46,
  },
  experienceLabelBox: {
    flex: 1,
  },
  experienceTitle: {
    color: '#f8fafc',
    fontSize: 16,
    fontWeight: 'bold',
  },
  experienceSub: {
    color: '#64748b',
    fontSize: 12,
    marginTop: 2,
  },
  experienceDetailDescription: {
    color: '#94a3b8',
    fontSize: 13,
    lineHeight: 18,
    marginTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#1e293b',
    paddingTop: 8,
  },
  capabilitiesBox: {
    backgroundColor: '#101827',
    borderRadius: 10,
    padding: 16,
    borderWidth: 1,
    borderColor: '#1e293b',
    marginBottom: 20,
  },
  capabilitiesHeader: {
    color: '#cbd5e1',
    fontSize: 13,
    fontWeight: 'bold',
    marginBottom: 10,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  capabilitiesGrid: {
    gap: 8,
  },
  capabilityItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  capabilityDot: {
    color: '#38bdf8',
    fontSize: 14,
    lineHeight: 18,
  },
  capabilityText: {
    color: '#94a3b8',
    fontSize: 13,
    lineHeight: 19,
    flex: 1,
  },
  capabilityBold: {
    color: '#f8fafc',
    fontWeight: 'bold',
  },
  actionButtonsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  primaryActionBtn: {
    backgroundColor: '#0284c7',
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 6,
  },
  primaryActionBtnText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: 'bold',
  },
  secondaryActionBtn: {
    backgroundColor: '#1e293b',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#334155',
  },
  secondaryActionBtnText: {
    color: '#cbd5e1',
    fontSize: 13,
    fontWeight: '600',
  },
  outlineActionBtn: {
    backgroundColor: 'transparent',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#38bdf8',
  },
  outlineActionBtnText: {
    color: '#38bdf8',
    fontSize: 13,
    fontWeight: '600',
  },

  // =========================================================================
  // ESTILOS SECCIÓN HABILIDADES
  // =========================================================================
  skillsSectionContainer: {
    marginBottom: 36,
    backgroundColor: '#0f172a',
    borderRadius: 14,
    padding: 24,
    borderWidth: 1,
    borderColor: '#1e293b',
  },
  sectionTitleRow: {
    marginBottom: 18,
  },
  sectionHeading: {
    color: '#f8fafc',
    fontSize: 20,
    fontWeight: 'bold',
  },
  sectionSubheading: {
    color: '#64748b',
    fontSize: 13,
    marginTop: 4,
  },
  skillsChipsWrapper: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  skillChipCard: {
    flexDirection: 'column',
    backgroundColor: '#1e293b',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#334155',
    minWidth: 140,
  },
  skillChipTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  skillChipAccent: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#38bdf8',
    flexShrink: 0,
  },
  skillChipLabel: {
    color: '#e2e8f0',
    fontSize: 13,
    fontWeight: '600',
    flex: 1,
  },
  skillChipScore: {
    color: '#94a3b8',
    fontSize: 11,
    fontWeight: '700',
  },
  skillBarTrack: {
    height: 4,
    borderRadius: 2,
    backgroundColor: '#0f172a',
    overflow: 'hidden',
  },
  skillBarFill: {
    height: 4,
    borderRadius: 2,
  },

  // =========================================================================
  // ESTILOS SECCIÓN IDEAS DE DESARROLLO
  // =========================================================================
  ideasSectionContainer: {
    marginBottom: 40,
    backgroundColor: '#0c1322',
    borderRadius: 16,
    padding: 24,
    borderWidth: 1,
    borderColor: '#1e3a5f',
    width: '100%',
  },
  ideasVerticalStack: {
    flexDirection: 'column',
    gap: 16,
    marginTop: 16,
    width: '100%',
  },
  ideaFullWidthCard: {
    backgroundColor: '#131e33',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#1e293b',
    padding: 20,
    width: '100%',
  },
  labBadge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(56, 189, 248, 0.1)',
    borderWidth: 1,
    borderColor: '#38bdf8',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 4,
    marginBottom: 8,
  },
  labBadgeText: {
    color: '#38bdf8',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0.8,
  },
  ideasGrid: {
    flexDirection: 'row', // Distribuye las tarjetas en filas horizontales en pantallas anchas
    flexWrap: 'wrap',     // Permite que bajen si no caben
    gap: 20,              // Espaciado uniforme entre tarjetas
    marginTop: 16,
    width: '100%',
    justifyContent: 'center', // Mantiene la alineación centrada si hay pocas tarjetas
  },
  ideaCard: {
    backgroundColor: '#131e33',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#1e293b',
    padding: 20,
    flex: 1,              // Permite que las tarjetas crezcan y llenen el espacio disponible
    minWidth: 320,        // En pantallas pequeñas no se encogerán menos de 320px
    maxWidth: 480,        // En PC adoptan un tamaño amplio y elegante
  },
  ideaCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  ideaTypeBadge: {
    backgroundColor: '#0284c7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
  },
  ideaTypeBadgeText: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: 'bold',
  },
  ideaCategoryBadge: {
    backgroundColor: '#1e293b',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#334155',
  },
  ideaCategoryBadgeText: {
    color: '#94a3b8',
    fontSize: 11,
  },
  ideaTitle: {
    color: '#f8fafc',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  ideaDesc: {
    color: '#94a3b8',
    fontSize: 13,
    lineHeight: 20,
    marginBottom: 12,
  },
  ideaVisionBox: {
    backgroundColor: '#0d1526',
    borderRadius: 8,
    padding: 12,
    borderLeftWidth: 3,
    borderLeftColor: '#38bdf8',
    marginBottom: 14,
  },
  ideaVisionHeading: {
    color: '#38bdf8',
    fontSize: 12,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  ideaVisionText: {
    color: '#cbd5e1',
    fontSize: 12,
    lineHeight: 18,
  },
  ideaCardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#1e293b',
    paddingTop: 12,
  },
  voteIdeaBtn: {
    backgroundColor: '#1e293b',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#334155',
  },
  voteIdeaBtnText: {
    color: '#38bdf8',
    fontSize: 12,
    fontWeight: 'bold',
  },
  voteIdeaBtnVoted: {
    backgroundColor: '#0f172a',
    borderColor: '#1e293b',
    opacity: 0.6,
  },
  commentIdeaBtn: {
    backgroundColor: '#0284c7',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 6,
  },
  commentIdeaBtnText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: 'bold',
  },

  backendNoticeBar: {
    marginTop: 28,
    marginBottom: 16,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: '#111827',
    borderWidth: 1,
    borderColor: '#334155',
    alignSelf: 'center',
    maxWidth: 760,
    width: '100%',
  },
  backendNoticeText: {
    color: '#cbd5e1',
    fontSize: 11,
    fontWeight: '500',
    lineHeight: 18,
    textAlign: 'center',
  },

  backendLoaderOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 20,
    backgroundColor: 'rgba(15, 23, 42, 0.96)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  backendLoaderCard: {
    width: '92%',
    maxWidth: 440,
    paddingVertical: 30,
    paddingHorizontal: 24,
    borderRadius: 18,
    backgroundColor: '#111827',
    borderWidth: 1,
    borderColor: '#334155',
    alignItems: 'center',
  },
  backendLoaderTitle: {
    color: '#e2e8f0',
    fontSize: 22,
    fontWeight: '700',
    marginTop: 14,
    textAlign: 'center',
  },
  backendLoaderSubtitle: {
    color: '#94a3b8',
    fontSize: 13,
    lineHeight: 20,
    marginTop: 10,
    textAlign: 'center',
  },
  backendLoaderProgressTrack: {
    height: 6,
    width: '100%',
    borderRadius: 3,
    backgroundColor: '#334155',
    marginTop: 16,
    overflow: 'hidden',
  },
  backendLoaderProgressFill: {
    height: '100%',
    width: '65%',
    borderRadius: 3,
    backgroundColor: '#8b5cf6',
  },

  // =========================================================================
  // ESTILOS SECCIÓN PROYECTOS
  // =========================================================================
  hiddenAdminDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#1e293b',
    alignSelf: 'center',
    marginBottom: 10,
    opacity: 0.3,
  },
  projectsSectionContainer: {
    marginBottom: 40,
  },
  filterBar: {
    marginBottom: 20,
    gap: 12,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0f172a',
    borderRadius: 8,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: '#1e293b',
  },
  searchInputField: {
    flex: 1,
    height: 44,
    color: '#f8fafc',
    fontSize: 14,
  },
  categoryScrollContainer: {
    flexDirection: 'row',
    gap: 8,
    paddingVertical: 4,
  },
  categoryPillBtn: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 6,
    backgroundColor: '#0f172a',
    borderWidth: 1,
    borderColor: '#1e293b',
  },
  categoryPillBtnActive: {
    backgroundColor: '#0284c7',
    borderColor: '#0284c7',
  },
  categoryPillText: {
    color: '#94a3b8',
    fontSize: 12,
    fontWeight: '600',
  },
  categoryPillTextActive: {
    color: '#ffffff',
    fontWeight: 'bold',
  },
  loadingBox: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  loadingLabel: {
    color: '#94a3b8',
    marginTop: 10,
    fontSize: 13,
  },
  emptyCardBox: {
    backgroundColor: '#0f172a',
    borderRadius: 12,
    padding: 30,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#1e293b',
  },
  emptyTitleText: {
    color: '#f8fafc',
    fontSize: 16,
    fontWeight: 'bold',
  },
  emptySubtitleText: {
    color: '#64748b',
    fontSize: 13,
    marginTop: 6,
  },
  projectsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
    justifyContent: 'flex-start',
    paddingHorizontal: 0,
  },

  projectCard: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: '#0f172a',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#1e293b',
    overflow: 'hidden',
    flexDirection: 'column',
    justifyContent: 'space-between',
  },
  cardCoverContainer: {
    height: 180,
    backgroundColor: '#1e293b',
    position: 'relative',
  },
  cardCoverImage: {
    width: '100%',
    height: '100%',
  },
  cardCategoryPill: {
    position: 'absolute',
    top: 10,
    left: 10,
    backgroundColor: 'rgba(15, 23, 42, 0.85)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  cardCategoryPillText: {
    color: '#38bdf8',
    fontSize: 11,
    fontWeight: 'bold',
  },
  cardBodyContent: {
    padding: 16,
    flex: 1,
  },
  cardTitleText: {
    color: '#f8fafc',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 6,
  },
  cardDescriptionText: {
    color: '#94a3b8',
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 12,
  },
  cardTechWrapper: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  cardTechBadge: {
    backgroundColor: '#1e293b',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
  },
  cardTechBadgeText: {
    color: '#cbd5e1',
    fontSize: 11,
  },
  cardFooterActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#1e293b',
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
  },
  voteCardBtn: {
    backgroundColor: '#1e293b',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
  },
  voteCardBtnText: {
    color: '#94a3b8',
    fontSize: 12,
    fontWeight: '600',
  },
  detailCardBtn: {
    backgroundColor: '#0284c7',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 6,
  },
  detailCardBtnText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: 'bold',
  },

  // =========================================================================
  // ESTILOS MODAL GENERAL
  // =========================================================================
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.85)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  modalBox: {
    width: '100%',
    maxWidth: 760,
    maxHeight: '90%',
    backgroundColor: '#0f172a',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#334155',
    overflow: 'hidden',
  },
  modalTopNav: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  modalBadgeRow: {
    flexDirection: 'row',
    gap: 8,
  },
  modalItemCategoryBadge: {
    backgroundColor: '#1e293b',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#38bdf8',
  },
  modalItemCategoryBadgeText: {
    color: '#38bdf8',
    fontSize: 12,
    fontWeight: 'bold',
  },
  closeBtnCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#1e293b',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#334155',
  },
  modalItemTitle: {
    color: '#ffffff',
    fontSize: 22,
    fontWeight: '900',
    marginBottom: 14,
  },
  modalBannerImg: {
    width: '100%',
    height: 220,
    borderRadius: 8,
    marginBottom: 18,
  },
  modalContentHeading: {
    color: '#f8fafc',
    fontSize: 15,
    fontWeight: 'bold',
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  modalBodyParagraph: {
    color: '#94a3b8',
    fontSize: 14,
    lineHeight: 22,
    marginBottom: 16,
  },
  problemDocCard: {
    backgroundColor: '#131d31',
    borderRadius: 8,
    padding: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#38bdf8',
    marginBottom: 18,
  },
  problemDocHeading: {
    color: '#38bdf8',
    fontSize: 13,
    fontWeight: 'bold',
    marginBottom: 6,
  },
  problemDocBody: {
    color: '#cbd5e1',
    fontSize: 13,
    lineHeight: 20,
  },
  modalInteractBar: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 18,
  },
  repoBtn: {
    backgroundColor: '#1e293b',
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#38bdf8',
  },
  repoBtnText: {
    color: '#38bdf8',
    fontSize: 13,
    fontWeight: 'bold',
  },
  voteModalBtn: {
    backgroundColor: '#0284c7',
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 6,
  },
  voteModalBtnText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: 'bold',
  },
  dividerLine: {
    height: 1,
    backgroundColor: '#1e293b',
    marginVertical: 18,
  },
  commentsContainer: {
    gap: 10,
    marginBottom: 16,
  },
  noCommentsNotice: {
    color: '#64748b',
    fontStyle: 'italic',
    fontSize: 13,
  },
  commentItemCard: {
    backgroundColor: '#1e293b',
    borderRadius: 8,
    padding: 12,
  },
  commentAuthorName: {
    color: '#38bdf8',
    fontSize: 13,
    fontWeight: 'bold',
  },
  commentContentText: {
    color: '#f8fafc',
    fontSize: 13,
    marginTop: 4,
  },
  commentFormCard: {
    backgroundColor: '#131d31',
    borderRadius: 10,
    padding: 16,
    borderWidth: 1,
    borderColor: '#1e293b',
  },
  commentFormTitle: {
    color: '#cbd5e1',
    fontSize: 13,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  formInput: {
    backgroundColor: '#090d16',
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#1e293b',
    color: '#f8fafc',
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 13,
    marginBottom: 10,
  },
  submitCommentBtn: {
    backgroundColor: '#0284c7',
    paddingVertical: 10,
    borderRadius: 6,
    alignItems: 'center',
  },
  submitCommentBtnText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: 'bold',
  },
  submitPrivateMsgBtn: {
    backgroundColor: '#10b981',
    paddingVertical: 10,
    borderRadius: 6,
    alignItems: 'center',
  },
  submitPrivateMsgBtnText: {
    color: '#0f172a',
    fontSize: 13,
    fontWeight: 'bold',
  },

  // =========================================================================
  // ESTILOS PANEL ADMIN
  // =========================================================================
  adminModalHeader: {
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#1e293b',
  },
  adminModalHeading: {
    color: '#f8fafc',
    fontSize: 18,
    fontWeight: 'bold',
  },
  adminTabsNavbar: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    backgroundColor: '#0b1120',
    borderBottomWidth: 1,
    borderBottomColor: '#1e293b',
    paddingHorizontal: 12,
    paddingTop: 8,
    gap: 6,
  },
  adminTabButton: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  adminTabButtonActive: {
    borderBottomColor: '#38bdf8',
  },
  adminTabButtonText: {
    color: '#94a3b8',
    fontSize: 13,
    fontWeight: '600',
  },
  adminTabButtonTextActive: {
    color: '#38bdf8',
    fontWeight: 'bold',
  },
  adminLogoutButton: {
    marginLeft: 'auto',
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  adminFormHeading: {
    color: '#f8fafc',
    fontSize: 15,
    fontWeight: 'bold',
    marginBottom: 12,
    marginTop: 8,
  },
  saveFormBtn: {
    backgroundColor: '#0284c7',
    paddingVertical: 11,
    borderRadius: 6,
    alignItems: 'center',
    marginTop: 4,
  },
  saveFormBtnText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: 'bold',
  },
  loginActionBtn: {
    backgroundColor: '#0284c7',
    paddingVertical: 11,
    borderRadius: 6,
    alignItems: 'center',
    marginTop: 6,
  },
  loginActionBtnText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: 'bold',
  },
  editCardHighlight: {
    backgroundColor: '#131e33',
    borderRadius: 10,
    padding: 18,
    borderWidth: 1,
    borderColor: '#38bdf8',
    marginBottom: 16,
  },
  cancelBtn: {
    backgroundColor: '#1e293b',
    paddingVertical: 11,
    borderRadius: 6,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#334155',
  },
  cancelBtnText: {
    color: '#cbd5e1',
    fontSize: 13,
    fontWeight: 'bold',
  },
  adminItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1e293b',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
    gap: 10,
  },
  statusToggleBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 4,
  },
  editRowBtn: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  deleteRowBtn: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  avatarEditorSection: {
    flexDirection: 'row',
    gap: 16,
    alignItems: 'center',
    backgroundColor: '#131e33',
    padding: 16,
    borderRadius: 10,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#1e293b',
  },
  avatarPreviewImg: {
    width: 90,
    height: 90,
    borderRadius: 10,
    backgroundColor: '#1e293b',
    borderWidth: 2,
    borderColor: '#38bdf8',
  },
  uploadLocalBtn: {
    backgroundColor: '#1e293b',
    borderWidth: 1,
    borderColor: '#38bdf8',
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderRadius: 6,
    alignItems: 'center',
  },
  uploadLocalBtnText: {
    color: '#38bdf8',
    fontSize: 12,
    fontWeight: 'bold',
  },
  availabilityCardToggle: {
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 16,
  },
  messageBoxItem: {
    backgroundColor: '#1e293b',
    padding: 14,
    borderRadius: 8,
    marginBottom: 10,
  },

  footerBar: {
    width: '100%',
    paddingVertical: 20,
    paddingHorizontal: 20, // Padding para que el texto no toque bordes
    alignItems: 'center',
    justifyContent: 'center',
    borderTopWidth: 1,
    borderTopColor: '#1e293b',
    backgroundColor: '#0b1120',
  },
  footerBarText: {
    color: '#64748b',
    fontSize: 12,
    textAlign: 'center', // Centra el texto del copyright en dispositivos móviles
    lineHeight: 18,
  },
});