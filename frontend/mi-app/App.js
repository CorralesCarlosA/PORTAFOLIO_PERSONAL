import React, { useState, useEffect, useRef } from 'react';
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
  Animated,
  useWindowDimensions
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
  if (trimmed.startsWith('/assets/') || trimmed.startsWith('assets/')) {
    return trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  }
  if (trimmed.endsWith('.svg') || trimmed.endsWith('.png') || trimmed.endsWith('.jpg') || trimmed.endsWith('.webp')) {
    return `${API_URL}/uploads/${trimmed.replace(/^\/+/, '')}`;
  }
  return `${API_URL}/uploads/${trimmed.replace(/^\/+/, '')}`;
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

const DEFAULT_OPERATION_TAGS = [
  'Web',
  'Análisis de Datos',
  'Robótica',
  'Móvil',
  'Backend / API',
  'IA & Automatización',
  'IoT / Hardware',
  'Desktop',
  'Cloud / DevOps',
];

const mergeUniqueTags = (...tagGroups) => {
  const seen = new Set();
  const result = [];
  for (const group of tagGroups) {
    if (!Array.isArray(group)) continue;
    for (const raw of group) {
      const clean = (raw || '').trim();
      if (!clean) continue;
      const key = clean.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        result.push(clean);
      }
    }
  }
  return result;
};

export default function App() {
  const { width: viewportWidth } = useWindowDimensions();
  const isMobile = viewportWidth < 720;

  // Estado del Perfil
  const [profile, setProfile] = useState(null);

  // Estado de Proyectos, Ideas y Categorías
  const [projects, setProjects] = useState([]);
  const [ideas, setIdeas] = useState([]);
  const [adminProjects, setAdminProjects] = useState([]);
  const [categories, setCategories] = useState([]);
  const [availableTags, setAvailableTags] = useState(DEFAULT_OPERATION_TAGS);
  const [selectedCategory, setSelectedCategory] = useState(0);
  const [selectedTag, setSelectedTag] = useState('');
  const [selectedIdeaTag, setSelectedIdeaTag] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedItem, setSelectedItem] = useState(null); // Proyecto o Idea en modal
  const [loading, setLoading] = useState(true);

  const [hasAnimatedSkills, setHasAnimatedSkills] = useState(false);
  const [skillProgress] = useState(new Animated.Value(0));
  // Modales
  const [showAdminModal, setShowAdminModal] = useState(false);
  const [adminTab, setAdminTab] = useState('projects');

  // Auth & Admin State
  const [token, setToken] = useState(null);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [bootstrapAvailable, setBootstrapAvailable] = useState(false);
  const [showBootstrapForm, setShowBootstrapForm] = useState(false);
  const [bootstrapKey, setBootstrapKey] = useState('');
  const [newAdminUsername, setNewAdminUsername] = useState('');
  const [newAdminPassword, setNewAdminPassword] = useState('');
  const [newAdminPasswordConfirm, setNewAdminPasswordConfirm] = useState('');
  const [isCreatingAdmin, setIsCreatingAdmin] = useState(false);
  const portfolioScrollRef = useRef(null);
  const projectsSectionY = useRef(0);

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
  const [newTags, setNewTags] = useState([]);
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
  const [newIdeaTags, setNewIdeaTags] = useState([]);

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
  const [editItemTags, setEditItemTags] = useState([]);
  const [customTagInput, setCustomTagInput] = useState('');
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
      fetchTags(),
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
      setEditCareerStartYear((data.career_start_year || 2022).toString());
      setEditExperienceYears((data.experience_years || 3).toString());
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

  const fetchAdminProjects = async (authToken = token) => {
    if (!authToken) return;
    try {
      const res = await fetch(`${API_URL}/admin/projects`, {
        headers: { 'Authorization': `Bearer ${authToken}` }
      });
      if (res.ok) {
        const data = await res.json();
        setAdminProjects(data);
      } else {
        console.error(`Error al cargar proyectos administrativos: HTTP ${res.status}`);
      }
    } catch (e) {
      console.error("Error al cargar proyectos administrativos:", e);
    }
  };

  const fetchCategories = async () => {
    try {
      const data = await fetchWithTimeout(`${API_URL}/categories`);
      setCategories(data);
      if (data.length > 0) {
        setNewCatId(data[0].id);
        setNewIdeaCatId(data[0].id);
      } else {
        setNewCatId(0);
        setNewIdeaCatId(0);
      }
    } catch (e) {
      console.error("Error al cargar categorías:", e);
    }
  };

  const fetchTags = async () => {
    try {
      const data = await fetchWithTimeout(`${API_URL}/tags`);
      if (Array.isArray(data)) {
        setAvailableTags(prev => mergeUniqueTags(DEFAULT_OPERATION_TAGS, prev, data));
      }
    } catch (e) {
      console.error("Error al cargar etiquetas:", e);
    }
  };

  const fetchAdminMessages = async (authToken = token) => {
    if (!authToken) return;
    try {
      const res = await fetch(`${API_URL}/admin/messages`, {
        headers: { 'Authorization': `Bearer ${authToken}` }
      });
      if (res.ok) {
        const data = await res.json();
        setMessages(data);
      } else {
        console.error(`Error al cargar mensajes administrativos: HTTP ${res.status}`);
      }
    } catch (e) {
      console.error("Error al cargar mensajes administrativos:", e);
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
    if (isLoggingIn) return;
    if (!username || !password) {
      alert("Ingresa usuario y contraseña.");
      return;
    }
    setIsLoggingIn(true);
    try {
      const formData = new FormData();
      formData.append('username', username);
      formData.append('password', password);

      const res = await fetch(`${API_URL}/token`, { method: 'POST', body: formData });
      const data = await res.json();
      if (res.ok && data.access_token) {
        setToken(data.access_token);
        setPassword('');
        setAdminTab('projects');
        setShowBootstrapForm(false);
        showToast("Sesión administrativa iniciada correctamente");
        await fetchAdminProjects(data.access_token);
        await fetchAdminMessages(data.access_token);
      } else {
        setPassword('');
        alert(data.detail || "No se pudo iniciar sesión. Revisa tus credenciales.");
      }
    } catch (e) {
      setPassword('');
      alert("Error al conectar con el servidor.");
    } finally {
      setIsLoggingIn(false);
    }
  };

  const openAdminPanel = async () => {
    setShowAdminModal(true);
    setShowBootstrapForm(false);
    try {
      const status = await fetchWithTimeout(`${API_URL}/admin/bootstrap/status`);
      setBootstrapAvailable(status.available === true);
    } catch (e) {
      setBootstrapAvailable(false);
      console.error("No se pudo consultar la configuración inicial del panel:", e);
    }
    if (token) {
      fetchAdminProjects(token);
      fetchAdminMessages(token);
    }
  };

  const handleBootstrapAdmin = async () => {
    if (!bootstrapKey || !newAdminUsername || !newAdminPassword || !newAdminPasswordConfirm) {
      alert("Completa la clave de configuración, usuario y contraseña.");
      return;
    }
    if (newAdminPassword !== newAdminPasswordConfirm) {
      alert("Las contraseñas no coinciden.");
      return;
    }

    setIsCreatingAdmin(true);
    try {
      const formData = new FormData();
      formData.append('bootstrap_key', bootstrapKey);
      formData.append('username', newAdminUsername);
      formData.append('password', newAdminPassword);
      formData.append('password_confirm', newAdminPasswordConfirm);
      const res = await fetch(`${API_URL}/admin/bootstrap`, { method: 'POST', body: formData });
      const data = await res.json();
      if (!res.ok || !data.access_token) {
        alert(data.detail || "No se pudo crear el usuario inicial.");
        return;
      }

      setToken(data.access_token);
      setBootstrapAvailable(false);
      setShowBootstrapForm(false);
      setBootstrapKey('');
      setNewAdminUsername('');
      setNewAdminPassword('');
      setNewAdminPasswordConfirm('');
      setAdminTab('projects');
      showToast("Usuario inicial creado; sesión administrativa iniciada.");
      await fetchAdminProjects(data.access_token);
      await fetchAdminMessages(data.access_token);
    } catch (e) {
      alert("Error al conectar con el servidor para crear el usuario.");
    } finally {
      setIsCreatingAdmin(false);
    }
  };

  const handleCreateAdminUser = async () => {
    if (!newAdminUsername || !newAdminPassword || !newAdminPasswordConfirm) {
      alert("Completa el usuario y la contraseña.");
      return;
    }
    if (newAdminPassword !== newAdminPasswordConfirm) {
      alert("Las contraseñas no coinciden.");
      return;
    }

    setIsCreatingAdmin(true);
    try {
      const formData = new FormData();
      formData.append('username', newAdminUsername);
      formData.append('password', newAdminPassword);
      formData.append('password_confirm', newAdminPasswordConfirm);
      const res = await fetch(`${API_URL}/admin/users`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.detail || "No se pudo crear el usuario.");
        return;
      }

      setNewAdminUsername('');
      setNewAdminPassword('');
      setNewAdminPasswordConfirm('');
      showToast(`Usuario "${data.username}" creado correctamente.`);
    } catch (e) {
      alert("Error al conectar con el servidor para crear el usuario.");
    } finally {
      setIsCreatingAdmin(false);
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
          const previewUrl = URL.createObjectURL(file);
          if (isEditing) {
            setSelectedEditImageFile(file);
            setEditItemImageUrl(previewUrl);
          } else {
            setSelectedProjectImageFile(file);
            setNewImageUrl(previewUrl);
          }
          showToast(`Imagen '${file.name}' seleccionada para carga local.`);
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
          const previewUrl = URL.createObjectURL(file);
          if (isEditing) {
            setSelectedEditArchFile(file);
            setEditItemArchitecture(previewUrl);
          } else {
            setSelectedArchFile(file);
            setNewArchitecture(previewUrl);
          }
          showToast(`Diagrama '${file.name}' seleccionado para carga local.`);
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
    if (!newCatId) {
      alert("No hay categorías disponibles. Actualiza la página e inténtalo nuevamente.");
      return;
    }
    try {
      const formData = new FormData();
      formData.append('title', newTitle.trim());
      formData.append('description', newDesc.trim());
      formData.append('repository_url', newRepo.trim() || 'https://github.com/');
      formData.append('problem_document', newDoc.trim());
      formData.append('image_url', newImageUrl.startsWith('blob:') ? '' : newImageUrl.trim());
      formData.append('live_url', newLiveUrl.trim());
      formData.append('impact_statement', newImpact.trim());
      formData.append('architecture_image_url', newArchitecture.startsWith('blob:') ? '' : newArchitecture.trim());
      formData.append('lessons_learned', newLessons.trim());
      formData.append('category_id', newCatId);
      formData.append('tags', newTags.join(', '));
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
        setNewTags([]);
        setCustomTagInput('');
        setSelectedProjectImageFile(null);
        setSelectedArchFile(null);
        fetchProjects();
        fetchAdminProjects();
        fetchTags();
        showToast("Proyecto registrado exitosamente con todos sus enlaces y recursos");
      } else {
        const errorData = await res.json().catch(() => ({}));
        alert(errorData.detail || "Error al guardar el proyecto en el servidor.");
      }
    } catch (e) {
      console.error("Error al crear proyecto:", e);
      alert("No se pudo conectar con el servidor. Verifica tu conexión e inténtalo nuevamente.");
    }
  };

  const handleCreateIdea = async () => {
    if (!newIdeaTitle.trim() || !newIdeaDesc.trim()) {
      alert("Por favor completa al menos el título y la descripción de la idea.");
      return;
    }
    if (!newIdeaCatId) {
      alert("No hay categorías disponibles. Actualiza la página e inténtalo nuevamente.");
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
      formData.append('tags', newIdeaTags.join(', '));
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
        setNewIdeaTags([]);
        setCustomTagInput('');

        await fetchIdeas();
        await fetchAdminProjects();
        await fetchTags();
        showToast("💡 Nueva idea registrada correctamente en el Laboratorio");
      } else {
        const errorData = await res.json().catch(() => ({}));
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
    setEditItemTags(Array.isArray(item.tags) ? item.tags : []);
    setCustomTagInput('');
    setSelectedEditImageFile(null);
    setSelectedEditArchFile(null);
  };

  // Admin: Guardar Edición de Proyecto o Idea
  const handleSaveEdit = async () => {
    if (!editingItem) return;
    if (!editItemCatId) {
      alert("Selecciona una categoría antes de guardar.");
      return;
    }
    try {
      const formData = new FormData();
      formData.append('title', editItemTitle.trim());
      formData.append('description', editItemDesc.trim());
      formData.append('repository_url', editItemRepo.trim());
      formData.append('problem_document', editItemDoc.trim());
      formData.append('image_url', editItemImageUrl.startsWith('blob:') ? '' : editItemImageUrl.trim());
      formData.append('live_url', editItemLiveUrl.trim());
      formData.append('impact_statement', editItemImpact.trim());
      formData.append('architecture_image_url', editItemArchitecture.startsWith('blob:') ? '' : editItemArchitecture.trim());
      formData.append('lessons_learned', editItemLessons.trim());
      formData.append('category_id', editItemCatId);
      formData.append('tags', editItemTags.join(', '));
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
        setEditItemTags([]);
        setCustomTagInput('');
        setSelectedEditImageFile(null);
        setSelectedEditArchFile(null);
        fetchProjects();
        fetchIdeas();
        fetchAdminProjects();
        fetchTags();
        showToast("Elemento actualizado correctamente en la base de datos");
      } else {
        const errorData = await res.json().catch(() => ({}));
        alert(errorData.detail || "Error al guardar cambios en el servidor.");
      }
    } catch (e) {
      console.error("Error al actualizar proyecto:", e);
      alert("No se pudo conectar con el servidor. Verifica tu conexión e inténtalo nuevamente.");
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

  // Etiquetas disponibles (predefinidas + personalizadas en BD)
  const allKnownTags = mergeUniqueTags(
    DEFAULT_OPERATION_TAGS,
    availableTags,
    ...projects.map(p => p.tags || []),
    ...ideas.map(i => i.tags || []),
    ...adminProjects.map(p => p.tags || [])
  );

  const projectTagsInUse = mergeUniqueTags(...projects.map(p => p.tags || []));
  const ideaTagsInUse = mergeUniqueTags(...ideas.map(i => i.tags || []));

  const toggleTagSelection = (selectedList, setSelectedList, tagName) => {
    const clean = (tagName || '').trim();
    if (!clean) return;
    const exists = selectedList.some(t => t.toLowerCase() === clean.toLowerCase());
    if (exists) {
      setSelectedList(selectedList.filter(t => t.toLowerCase() !== clean.toLowerCase()));
    } else {
      setSelectedList([...selectedList, clean]);
    }
  };

  const addCustomTag = (selectedList, setSelectedList) => {
    const parts = customTagInput
      .split(',')
      .map(t => t.trim())
      .filter(Boolean);
    if (parts.length === 0) return;
    const nextSelected = mergeUniqueTags(selectedList, parts);
    setSelectedList(nextSelected);
    setAvailableTags(prev => mergeUniqueTags(DEFAULT_OPERATION_TAGS, prev, parts));
    setCustomTagInput('');
  };

  const renderTagSelector = (selectedList, setSelectedList, labelText) => (
    <View style={styles.tagSelectorContainer}>
      <Text style={styles.tagSelectorLabel}>{labelText}</Text>

      {selectedList.length > 0 ? (
        <View style={styles.selectedTagsWrap}>
          {selectedList.map((tag, idx) => (
            <TouchableOpacity
              key={`${tag}-${idx}`}
              style={styles.selectedTagChip}
              onPress={() => toggleTagSelection(selectedList, setSelectedList, tag)}
            >
              <Text style={styles.selectedTagChipText}>🏷️ {tag} ✕</Text>
            </TouchableOpacity>
          ))}
        </View>
      ) : (
        <Text style={styles.tagSelectorHint}>
          Selecciona una o varias etiquetas o escribe una personalizada (ej. Web, Análisis de Datos, Robótica).
        </Text>
      )}

      <View style={styles.suggestedTagsWrap}>
        {allKnownTags.map((tag) => {
          const isSelected = selectedList.some(t => t.toLowerCase() === tag.toLowerCase());
          return (
            <TouchableOpacity
              key={tag}
              style={[styles.suggestedTagChip, isSelected && styles.suggestedTagChipActive]}
              onPress={() => toggleTagSelection(selectedList, setSelectedList, tag)}
            >
              <Text style={[styles.suggestedTagChipText, isSelected && styles.suggestedTagChipTextActive]}>
                {isSelected ? `✓ ${tag}` : `+ ${tag}`}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <View style={styles.customTagInputRow}>
        <TextInput
          placeholder="Nueva etiqueta (ej. Robótica, IoT, Visión Artificial)..."
          placeholderTextColor="#64748b"
          value={customTagInput}
          onChangeText={setCustomTagInput}
          onSubmitEditing={() => addCustomTag(selectedList, setSelectedList)}
          style={[styles.formInput, { flex: 1, marginBottom: 0 }]}
        />
        <TouchableOpacity
          style={styles.addCustomTagBtn}
          onPress={() => addCustomTag(selectedList, setSelectedList)}
        >
          <Text style={styles.addCustomTagBtnText}>+ Agregar</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  // Filtro de proyectos
  const filteredProjects = projects.filter(p => {
    const matchesCategory = selectedCategory === 0 || p.category_id === selectedCategory;
    const matchesTag = !selectedTag || (Array.isArray(p.tags) && p.tags.some(t => t.toLowerCase() === selectedTag.toLowerCase()));
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch = !q ||
      p.title.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q) ||
      (Array.isArray(p.tags) && p.tags.some(t => t.toLowerCase().includes(q)));
    return matchesCategory && matchesTag && matchesSearch;
  });

  const filteredIdeas = ideas.filter(idea => {
    const matchesTag = !selectedIdeaTag || (Array.isArray(idea.tags) && idea.tags.some(t => t.toLowerCase() === selectedIdeaTag.toLowerCase()));
    return matchesTag;
  });

  const currentYear = new Date().getFullYear();

  const formattedAvatar = avatarPreview
    ? resolveImageUrl(avatarPreview)
    : profile?.avatar_url
      ? resolveImageUrl(profile.avatar_url)
      : "https://github.com/CorralesCarlosA.png";

  // Lista de habilidades técnicas — tecnologías asociadas a backend y desarrollo
  const skillsList = (profile?.skills || "Python, FastAPI, Django REST Framework, APIs RESTful, PostgreSQL, SQLite, Git, Automatización IA, React Native, JavaScript")
    .split(',')
    .map(s => s.trim())
    .filter(Boolean)
    .map(s => {
      const parts = s.split(':');
      return { name: parts[0].trim() };
    });

  const getDevIcon = (skillName) => {
    const name = skillName.toLowerCase().replace(/[\s\-_.]/g, '');
    const map = {
      'python': 'python/python-original.svg',
      'fastapi': 'fastapi/fastapi-original.svg',
      'django': 'django/django-plain.svg',
      'djangorestframework': 'django/django-plain.svg',
      'drf': 'django/django-plain.svg',
      'javascript': 'javascript/javascript-original.svg',
      'reactnative': 'react/react-original.svg',
      'react': 'react/react-original.svg',
      'postgresql': 'postgresql/postgresql-original.svg',
      'sqlite': 'sqlite/sqlite-original.svg',
      'git': 'git/git-original.svg',
      'html': 'html5/html5-original.svg',
      'css': 'css3/css3-original.svg',
      'apisrest': 'postman/postman-original.svg',
      'apisrestful': 'postman/postman-original.svg',
      'automatizacionia': 'tensorflow/tensorflow-original.svg',
      'automatizaciónia': 'tensorflow/tensorflow-original.svg',
      'ia': 'tensorflow/tensorflow-original.svg',
      'ai': 'tensorflow/tensorflow-original.svg'
    };
    const path = map[name] || 'devicon/devicon-original.svg';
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
      <View style={[styles.navbar, isMobile && styles.navbarMobile]}>
        <View style={[styles.brandContainer, isMobile && styles.brandContainerMobile]}>
          <View style={styles.brandBadge}>
            <Text style={styles.brandBadgeText}>CC</Text>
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

        <View style={[styles.navLinks, isMobile && styles.navLinksMobile]}>
          <TouchableOpacity
            style={styles.navSectionBtn}
            accessibilityRole="button"
            onPress={() => portfolioScrollRef.current?.scrollTo({ y: projectsSectionY.current, animated: true })}
          >
            <Text style={styles.navSectionBtnText}>Proyectos</Text>
          </TouchableOpacity>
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
        ref={portfolioScrollRef}
        contentContainerStyle={[styles.scrollContent, isMobile && styles.scrollContentMobile]}
        showsVerticalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}>
        {/* // <--- CAPTURA EL SCROLL DE FORMA FLUIDA (60 FPS */}
        {/* ========================================================================= */}
        {/* PRIMER DIV GRANDE: CARTELERA DE EXPERIENCIA Y CAPACIDADES TÉCNICAS         */}
        {/* ========================================================================= */}
        <View style={[styles.billboardContainer, isMobile && styles.billboardContainerMobile]}>
          <View style={[styles.billboardGrid, isMobile && styles.billboardGridMobile]}>

            {/* COLUMNA 1: FOTO EN MARCO DE CARTELERA PANORÁMICA */}
            <View style={[styles.billboardPosterCol, isMobile && styles.billboardPosterColMobile]}>
              <View style={[styles.billboardPosterFrame, isMobile && styles.billboardPosterFrameMobile]}>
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

              {/* BOTÓN PARA DESCARGAR CV (PDF) */}
              <TouchableOpacity
                style={styles.csvActionButton}
                onPress={() => {
                  const targetUrl = profile?.cv_url
                    ? (profile.cv_url.startsWith('http') ? profile.cv_url : `${API_URL}${profile.cv_url}`)
                    : `${API_URL}/profile/cv`;
                  Linking.openURL(targetUrl);
                }}
                activeOpacity={0.8}
              >
                <Image
                  source={require('./assets/pdf.png')}
                  style={styles.csvIconImage}
                  resizeMode="contain"
                />
                <Text style={styles.csvActionButtonText}>Descargar CV (PDF)</Text>
              </TouchableOpacity>

              <View style={styles.trajectoryBox}>
                <Text style={styles.capabilitiesHeader}>Mi Trayectoria Profesional:</Text>
                <Text style={[styles.billboardBioText, { fontSize: 12, lineHeight: 18, marginBottom: 0 }]}>
                  {profile?.trajectory || "Desarrollo de software continuo desde 2022, enfocado en la construcción de arquitecturas backend confiables, diseño de APIs RESTful y optimización de flujos de datos e integración con inteligencia artificial."}
                </Text>
              </View>
            </View>

            {/* COLUMNA 2: EXPERIENCIA, CAPACIDADES Y PROPUESTA DE VALOR */}
            <View style={[styles.billboardDetailsCol, isMobile && styles.billboardDetailsColMobile]}>
              <View style={styles.sectionPillTag}>
                <Text style={styles.sectionPillTagText}>INGENIERÍA DE SOFTWARE · PYTHON · APIs</Text>
              </View>

              <Text style={[styles.billboardMainTitle, isMobile && styles.billboardMainTitleMobile]}>
                Construyo backends sólidos para resolver problemas reales.
              </Text>

              <Text style={styles.heroRoleText}>
                {profile?.headline || 'Ingeniero de Sistemas · Desarrollador Backend'}
              </Text>

              <Text style={styles.billboardBioText}>
                {profile?.bio || "Desarrollador enfocado en desarrollo backend con Python, diseño y construcción de APIs RESTful, arquitecturas modulares, gestión de bases de datos relacionales y automatización con Inteligencia Artificial."}
              </Text>

              <View style={styles.heroCtaRow}>
                {profile?.email ? (
                  <TouchableOpacity
                    style={styles.heroPrimaryCta}
                    accessibilityRole="link"
                    onPress={() => Linking.openURL(`mailto:${profile.email}`)}
                  >
                    <Text style={styles.heroPrimaryCtaText}>Hablemos de una oportunidad ↗</Text>
                  </TouchableOpacity>
                ) : null}
                <TouchableOpacity
                  style={styles.heroSecondaryCta}
                  accessibilityRole="button"
                  onPress={() => portfolioScrollRef.current?.scrollTo({ y: projectsSectionY.current, animated: true })}
                >
                  <Text style={styles.heroSecondaryCtaText}>Explorar proyectos</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.heroTechRow}>
                {['Python', 'FastAPI', 'PostgreSQL', 'Automatización IA'].map((skill) => (
                  <View key={skill} style={styles.heroTechChip}>
                    <Text style={styles.heroTechChipText}>{skill}</Text>
                  </View>
                ))}
              </View>

              {/* RESUMEN PROFESIONAL EN INGLÉS PARA RECLUTADORES INTERNACIONALES */}
              <View style={styles.englishSummaryCard}>
                <View style={styles.englishSummaryHeader}>
                  <View style={styles.englishBadge}>
                    <Text style={styles.englishBadgeText}>ENGLISH SUMMARY</Text>
                  </View>
                  <Text style={styles.englishSummaryRole}>Junior Backend Developer</Text>
                </View>
                <Text style={styles.englishSummaryText}>
                  I build and document REST APIs with Python, work with relational databases, and automate data workflows. Interested in remote opportunities.
                </Text>
              </View>

              {/* SOLUCIONES Y CAPACIDADES TÉCNICAS */}
              <View style={styles.capabilitiesBox}>
                <Text style={styles.capabilitiesHeader}>Soluciones y Capacidades Técnicas:</Text>
                <View style={styles.capabilitiesGrid}>
                  <View style={styles.capabilityItem}>
                    <Text style={styles.capabilityDot}>•</Text>
                    <Text style={styles.capabilityText}>
                      <Text style={styles.capabilityBold}>Backend en Python (FastAPI / Django REST Framework):</Text> APIs modulares y documentadas.
                    </Text>
                  </View>
                  <View style={styles.capabilityItem}>
                    <Text style={styles.capabilityDot}>•</Text>
                    <Text style={styles.capabilityText}>
                      <Text style={styles.capabilityBold}>APIs RESTful Seguras:</Text> Autenticación JWT, documentación interactiva OpenAPI/Swagger, validación estricta y arquitectura limpia.
                    </Text>
                  </View>
                  <View style={styles.capabilityItem}>
                    <Text style={styles.capabilityDot}>•</Text>
                    <Text style={styles.capabilityText}>
                      <Text style={styles.capabilityBold}>Bases de Datos Relacionales:</Text> Persistencia con PostgreSQL o SQLite y SQLAlchemy.
                    </Text>
                  </View>
                  <View style={styles.capabilityItem}>
                    <Text style={styles.capabilityDot}>•</Text>
                    <Text style={styles.capabilityText}>
                      <Text style={styles.capabilityBold}>Automatización:</Text> Integración de APIs de IA y procesamiento de datos.
                    </Text>
                  </View>
                </View>
              </View>

            </View>
          </View>
        </View>


        <View style={[styles.skillsSectionContainer, isMobile && styles.sectionContainerMobile]}>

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
                Tecnologías y herramientas aplicadas en proyectos de backend y desarrollo de software
              </Text>
            </View>
          </View>

          <View style={styles.skillsChipsWrapper}>
            {skillsList.map((skill, index) => (
              <View key={index} style={styles.skillChipCard}>
                <Image
                  source={{ uri: getDevIcon(skill.name) }}
                  style={{ width: 26, height: 26, marginRight: 10 }}
                  resizeMode="contain"
                />
                <Text style={styles.skillChipLabel}>{skill.name}</Text>
              </View>
            ))}
          </View>
        </View>
        {/* SECCIÓN DESTACADA: ARQUITECTURA DE LA PLATAFORMA */}
        <View style={[styles.portfolioTechFullCard, isMobile && styles.sectionContainerMobile]}>
          <View style={styles.portfolioTechHeader}>
            <View style={styles.techBadgePill}>
              <Text style={styles.techBadgePillText}>ARQUITECTURA</Text>
            </View>
            <Text style={styles.portfolioTechTitle}>
              Stack de la plataforma
            </Text>
            <Text style={styles.portfolioTechSubtitle}>
              Interfaz web conectada a una API y persistencia relacional configurable.
            </Text>
          </View>

          <View style={[styles.portfolioTechGrid, isMobile && styles.mobileStack]}>
            <View style={[styles.techSpecBox, isMobile && styles.mobileFullWidth]}>
              <Text style={styles.techSpecCategory}>Frontend Web</Text>
              <Text style={styles.techSpecMain}>React Native · Expo Web</Text>
              <Text style={styles.techSpecDesc}>
                Interfaz adaptable construida con React Native y publicada para navegadores mediante Expo.
              </Text>
            </View>

            <View style={[styles.techSpecBox, isMobile && styles.mobileFullWidth]}>
              <Text style={styles.techSpecCategory}>Backend API REST</Text>
              <Text style={styles.techSpecMain}>Python & FastAPI</Text>
              <Text style={styles.techSpecDesc}>
                API REST con autenticación JWT, configuración CORS y documentación OpenAPI.
              </Text>
            </View>

            <View style={[styles.techSpecBox, isMobile && styles.mobileFullWidth]}>
              <Text style={styles.techSpecCategory}>Persistencia Relacional</Text>
              <Text style={styles.techSpecMain}>SQLAlchemy · SQLite / PostgreSQL</Text>
              <Text style={styles.techSpecDesc}>
                La conexión se configura con DATABASE_URL; SQLite es el valor local predeterminado y PostgreSQL también está soportado.
              </Text>
            </View>
          </View>
        </View>
        {/* SECCIÓN 4: PROYECTOS REALIZADOS & CÓDIGO FUENTE                           */}
        {/* ========================================================================= */}
        <View
          style={styles.projectsSectionContainer}
          onLayout={(event) => { projectsSectionY.current = event.nativeEvent.layout.y; }}
        >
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

              {categories
                .filter(cat => projects.filter(p => p.category_id === cat.id).length > 0)
                .map(cat => {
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

            {projectTagsInUse.length > 0 && (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryScrollContainer}>
                <TouchableOpacity
                  style={[styles.tagFilterPillBtn, !selectedTag && styles.tagFilterPillBtnActive]}
                  onPress={() => setSelectedTag('')}
                >
                  <Text style={[styles.tagFilterPillText, !selectedTag && styles.tagFilterPillTextActive]}>
                    🏷️ Todas las etiquetas
                  </Text>
                </TouchableOpacity>
                {projectTagsInUse.map(tag => {
                  const count = projects.filter(p => Array.isArray(p.tags) && p.tags.some(t => t.toLowerCase() === tag.toLowerCase())).length;
                  const isActive = selectedTag.toLowerCase() === tag.toLowerCase();
                  return (
                    <TouchableOpacity
                      key={tag}
                      style={[styles.tagFilterPillBtn, isActive && styles.tagFilterPillBtnActive]}
                      onPress={() => setSelectedTag(isActive ? '' : tag)}
                    >
                      <Text style={[styles.tagFilterPillText, isActive && styles.tagFilterPillTextActive]}>
                        🏷️ {tag} ({count})
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            )}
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
            <View style={[styles.projectsGrid, isMobile && styles.projectsGridMobile]}>
              {filteredProjects.map((project) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  onSelect={setSelectedItem}
                />
              ))}
            </View>
          )}
        </View>

        {/* SECCIÓN IDEAS DE DESARROLLO (LABORATORIO EN FASE DE DISEÑO) */}
        <View style={[styles.ideasSectionContainer, isMobile && styles.sectionContainerMobile]}>
          <View style={styles.sectionTitleRow}>
            <View style={styles.labBadge}>
              <Text style={styles.labBadgeText}>LABORATORIO DE INNOVACIÓN</Text>
            </View>
            <Text style={styles.sectionHeading}>Ideas de Desarrollo</Text>
            <Text style={styles.sectionSubheading}>
              Iniciativas y arquitecturas en fase de diseño. Explora las especificaciones técnicas y propuestas en desarrollo.
            </Text>
          </View>

          {ideas.length === 0 ? (
            <View style={styles.emptyCardBox}>
              <Text style={styles.emptyTitleText}>No hay ideas de desarrollo publicadas actualmente</Text>
            </View>
          ) : (
            <View>
              {ideaTagsInUse.length > 0 && (
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={[styles.categoryScrollContainer, { marginBottom: 14 }]}>
                  <TouchableOpacity
                    style={[styles.tagFilterPillBtn, !selectedIdeaTag && styles.tagFilterPillBtnActive]}
                    onPress={() => setSelectedIdeaTag('')}
                  >
                    <Text style={[styles.tagFilterPillText, !selectedIdeaTag && styles.tagFilterPillTextActive]}>
                      🏷️ Todas ({ideas.length})
                    </Text>
                  </TouchableOpacity>
                  {ideaTagsInUse.map(tag => {
                    const count = ideas.filter(i => Array.isArray(i.tags) && i.tags.some(t => t.toLowerCase() === tag.toLowerCase())).length;
                    const isActive = selectedIdeaTag.toLowerCase() === tag.toLowerCase();
                    return (
                      <TouchableOpacity
                        key={tag}
                        style={[styles.tagFilterPillBtn, isActive && styles.tagFilterPillBtnActive]}
                        onPress={() => setSelectedIdeaTag(isActive ? '' : tag)}
                      >
                        <Text style={[styles.tagFilterPillText, isActive && styles.tagFilterPillTextActive]}>
                          🏷️ {tag} ({count})
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>
              )}

              {filteredIdeas.length === 0 ? (
                <View style={styles.emptyCardBox}>
                  <Text style={styles.emptyTitleText}>No hay proyectos en ejecución con esta etiqueta</Text>
                  <Text style={styles.emptySubtitleText}>Prueba seleccionando otra etiqueta de plataforma u operación.</Text>
                </View>
              ) : (
                <View style={styles.ideasVerticalStack}>
                  {filteredIdeas.map((idea) => (
                    <TouchableOpacity
                      key={idea.id}
                      style={[styles.ideaFullWidthCard, isMobile && styles.ideaFullWidthCardMobile]}
                      onPress={() => setSelectedItem(idea)}
                      activeOpacity={0.88}
                    >
                      <View style={[styles.ideaCardHeader, isMobile && styles.ideaCardHeaderMobile]}>
                        <View style={{ flex: 1, marginRight: 12 }}>
                          <Text style={styles.ideaTitle}>{idea.title}</Text>
                          <Text style={styles.ideaCategoryBadgeText}>
                            Categoría: {idea.category_name || "Innovación"}
                          </Text>
                        </View>
                        <View style={idea.live_url ? [styles.ideaTypeBadge, { backgroundColor: '#059669' }] : [styles.ideaTypeBadge, { backgroundColor: '#1e3a8a' }]}>
                          <Text style={styles.ideaTypeBadgeText}>
                            {idea.live_url ? 'Demo Disponible 🚀' : '💡 En Fase de Diseño'}
                          </Text>
                        </View>
                      </View>

                      {Array.isArray(idea.tags) && idea.tags.length > 0 && (
                        <View style={styles.operationTagsRow}>
                          {idea.tags.map((tag, idx) => (
                            <View key={`${idea.id}-tag-${idx}`} style={styles.operationTagPill}>
                              <Text style={styles.operationTagText}>🏷️ {tag}</Text>
                            </View>
                          ))}
                        </View>
                      )}

                      <Text style={styles.ideaDesc}>{idea.description}</Text>

                  {idea.problem_document ? (
                    <View style={styles.ideaVisionBox}>
                      <Text style={styles.ideaVisionHeading}>Objetivo & Visión Técnica:</Text>
                      <Text style={styles.ideaVisionText} numberOfLines={2}>{idea.problem_document}</Text>
                    </View>
                  ) : null}

                  <View style={[styles.ideaCardFooter, isMobile && styles.ideaCardFooterMobile]}>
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
          )}
        </View>

        <TouchableOpacity
          style={styles.hiddenAdminDot}
          accessibilityRole="button"
          accessibilityLabel="Acceso al panel administrativo"
          hitSlop={12}
          onPress={openAdminPanel}
          activeOpacity={0.75}
        />

        <View style={styles.backendNoticeBar}>
          <Text style={styles.backendNoticeText}>
            Portafolio en constante evolución técnica y actualización continua.
          </Text>
        </View>

      </ScrollView>

      {/* ========================================================================= */}
      {/* MODAL: DETALLES DE PROYECTO O IDEA DE DESARROLLO                          */}
      {/* ========================================================================= */}
      {selectedItem && (
        <Modal animationType="fade" transparent={true} visible={true} onRequestClose={() => setSelectedItem(null)}>
          <View style={styles.modalBackdrop}>
            <View style={[styles.modalBox, isMobile && styles.modalBoxMobile]}>
              <ScrollView contentContainerStyle={{ padding: isMobile ? 16 : 24 }}>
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
                    ) : (
                      <View style={[styles.modalItemCategoryBadge, { backgroundColor: '#059669' }]}>
                        <Text style={styles.modalItemCategoryBadgeText}>Proyecto Operativo</Text>
                      </View>
                    )}
                  </View>

                  <TouchableOpacity onPress={() => setSelectedItem(null)} style={styles.closeBtnCircle}>
                    <Text style={{ color: '#fff', fontSize: 16, fontWeight: 'bold' }}>✕</Text>
                  </TouchableOpacity>
                </View>

                <Text style={styles.modalItemTitle}>{selectedItem.title}</Text>

                {Array.isArray(selectedItem.tags) && selectedItem.tags.length > 0 && (
                  <View style={[styles.operationTagsRow, { marginBottom: 14 }]}>
                    {selectedItem.tags.map((tag, idx) => (
                      <View key={`modal-tag-${idx}`} style={styles.operationTagPill}>
                        <Text style={styles.operationTagText}>🏷️ {tag}</Text>
                      </View>
                    ))}
                  </View>
                )}

                {(selectedItem.image_url || selectedItem.media?.[0]?.file_path) ? (
                  <Image
                    source={{
                      uri: resolveImageUrl(
                        selectedItem.image_url && selectedItem.image_url.trim().length > 0
                          ? selectedItem.image_url
                          : selectedItem.media?.[0]?.file_path || '/uploads/cubicaje_swagger.svg'
                      )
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
                      source={{ uri: resolveImageUrl(selectedItem.architecture_image_url) }}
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
                  ) : null}

                  {selectedItem.repository_url ? (
                    <TouchableOpacity
                      style={styles.repoBtn}
                      onPress={() => Linking.openURL(selectedItem.repository_url)}
                    >
                      <Text style={styles.repoBtnText}>Ver Repositorio en GitHub</Text>
                    </TouchableOpacity>
                  ) : null}
                </View>

                {/* CONTACTO DIRECTO PRIVADO SOBRE EL PROYECTO */}
                <View style={[styles.commentFormCard, { marginTop: 24 }]}>
                  <Text style={styles.commentFormTitle}>Contactar Directamente sobre este proyecto</Text>
                  <View style={{ backgroundColor: '#0f172a', padding: 10, borderRadius: 6, marginBottom: 12 }}>
                    <Text style={{ color: '#38bdf8', fontSize: 13, fontWeight: 'bold' }}>📌 {selectedItem.title}</Text>
                  </View>
                  <TextInput
                    placeholder="Tu Correo Electrónico"
                    placeholderTextColor="#64748b"
                    value={msgEmail}
                    onChangeText={setMsgEmail}
                    style={styles.formInput}
                  />
                  <TextInput
                    placeholder="Escribe tu mensaje privado para Carlos sobre este desarrollo..."
                    placeholderTextColor="#64748b"
                    value={msgText}
                    onChangeText={setMsgText}
                    multiline
                    style={[styles.formInput, { height: 80 }]}
                  />
                  <TouchableOpacity style={styles.submitPrivateMsgBtn} onPress={handlePrivateMsg}>
                    <Text style={styles.submitPrivateMsgBtnText}>Enviar Mensaje Directo al Desarrollador</Text>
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
            <View style={[styles.modalBox, { maxWidth: 900 }, isMobile && styles.modalBoxMobile]}>
              <View style={styles.adminModalHeader}>
                <View style={styles.modalTopNav}>
                  <Text style={styles.adminModalHeading}>Panel de Control del Desarrollador</Text>
                  <TouchableOpacity onPress={() => setShowAdminModal(false)} style={styles.closeBtnCircle}>
                    <Text style={{ color: '#fff', fontSize: 16, fontWeight: 'bold' }}>✕</Text>
                  </TouchableOpacity>
                </View>
              </View>

              {!token ? (
                <View style={{ padding: isMobile ? 16 : 28 }}>
                  <Text style={{ color: '#94a3b8', marginBottom: 18, fontSize: 14 }}>
                    Ingresa tus credenciales administrativas para gestionar proyectos, ideas, perfil, foto de cartelera y mensajes.
                  </Text>
                  <Text style={{ color: '#cbd5e1', marginBottom: 6, fontSize: 13 }}>Usuario:</Text>
                  <TextInput
                    placeholder="Usuario"
                    placeholderTextColor="#64748b"
                    value={username}
                    onChangeText={setUsername}
                    autoCapitalize="none"
                    autoCorrect={false}
                    autoComplete="username"
                    accessibilityLabel="Usuario administrativo"
                    style={styles.formInput}
                  />
                  <Text style={{ color: '#cbd5e1', marginBottom: 6, fontSize: 13 }}>Contraseña:</Text>
                  <TextInput
                    placeholder="Contraseña"
                    secureTextEntry
                    placeholderTextColor="#64748b"
                    value={password}
                    onChangeText={setPassword}
                    autoCapitalize="none"
                    autoComplete="current-password"
                    accessibilityLabel="Contraseña administrativa"
                    onSubmitEditing={handleLogin}
                    style={styles.formInput}
                  />
                  <TouchableOpacity
                    style={[styles.loginActionBtn, isLoggingIn && { opacity: 0.6 }]}
                    onPress={handleLogin}
                    disabled={isLoggingIn}
                    accessibilityRole="button"
                  >
                    <Text style={styles.loginActionBtnText}>
                      {isLoggingIn ? "Verificando..." : "Iniciar Sesión Administrativa"}
                    </Text>
                  </TouchableOpacity>

                  {bootstrapAvailable ? (
                    <View style={{ marginTop: 20 }}>
                      <TouchableOpacity
                        onPress={() => setShowBootstrapForm(!showBootstrapForm)}
                        accessibilityRole="button"
                      >
                        <Text style={{ color: '#38bdf8', fontWeight: '700', fontSize: 13 }}>
                          {showBootstrapForm ? "Cancelar creación inicial" : "Crear primer usuario"}
                        </Text>
                      </TouchableOpacity>

                      {showBootstrapForm ? (
                        <View style={styles.editCardHighlight}>
                          <Text style={styles.adminFormHeading}>Configurar el primer usuario administrativo</Text>
                          <Text style={{ color: '#94a3b8', fontSize: 12, marginBottom: 10 }}>
                            Ingresa la clave temporal configurada en el servidor. Esta opción se desactiva después del primer uso.
                          </Text>
                          <TextInput
                            placeholder="Clave inicial del servidor"
                            placeholderTextColor="#64748b"
                            value={bootstrapKey}
                            onChangeText={setBootstrapKey}
                            secureTextEntry
                            autoCapitalize="none"
                            autoComplete="off"
                            accessibilityLabel="Clave de configuración inicial"
                            style={styles.formInput}
                          />
                          <TextInput
                            placeholder="Nuevo usuario (3–32 caracteres)"
                            placeholderTextColor="#64748b"
                            value={newAdminUsername}
                            onChangeText={setNewAdminUsername}
                            autoCapitalize="none"
                            autoCorrect={false}
                            autoComplete="username"
                            accessibilityLabel="Nuevo usuario administrador"
                            style={styles.formInput}
                          />
                          <TextInput
                            placeholder="Contraseña (mínimo 14 caracteres)"
                            placeholderTextColor="#64748b"
                            value={newAdminPassword}
                            onChangeText={setNewAdminPassword}
                            secureTextEntry
                            autoCapitalize="none"
                            autoComplete="new-password"
                            accessibilityLabel="Contraseña del nuevo administrador"
                            style={styles.formInput}
                          />
                          <TextInput
                            placeholder="Confirmar contraseña"
                            placeholderTextColor="#64748b"
                            value={newAdminPasswordConfirm}
                            onChangeText={setNewAdminPasswordConfirm}
                            secureTextEntry
                            autoCapitalize="none"
                            autoComplete="new-password"
                            accessibilityLabel="Confirmación de contraseña"
                            style={styles.formInput}
                          />
                          <TouchableOpacity
                            style={[styles.loginActionBtn, isCreatingAdmin && { opacity: 0.6 }]}
                            onPress={handleBootstrapAdmin}
                            disabled={isCreatingAdmin}
                            accessibilityRole="button"
                          >
                            <Text style={styles.loginActionBtnText}>
                              {isCreatingAdmin ? "Creando usuario..." : "Crear usuario inicial"}
                            </Text>
                          </TouchableOpacity>
                        </View>
                      ) : null}
                    </View>
                  ) : null}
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

                    <TouchableOpacity
                      style={[styles.adminTabButton, adminTab === 'users' && styles.adminTabButtonActive]}
                      onPress={() => setAdminTab('users')}
                    >
                      <Text style={[styles.adminTabButtonText, adminTab === 'users' && styles.adminTabButtonTextActive]}>
                        Usuarios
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

                            <Text style={{ color: '#cbd5e1', fontSize: 12, marginBottom: 6, marginTop: 4 }}>Categoría:</Text>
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

                            {renderTagSelector(editItemTags, setEditItemTags, "Etiquetas (Plataforma / Tipo de Operación):")}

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
                              <TouchableOpacity style={[styles.cancelBtn, { flex: 1 }]} onPress={() => { setEditingItem(null); setCustomTagInput(''); }}>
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
                            
                            <Text style={{ color: '#cbd5e1', fontSize: 12, marginBottom: 6, marginTop: 4 }}>Categoría:</Text>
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

                            {renderTagSelector(newTags, setNewTags, "Etiquetas (Plataforma / Tipo de Operación):")}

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
                              {Array.isArray(p.tags) && p.tags.length > 0 && (
                                <View style={[styles.operationTagsRow, { marginTop: 6, marginBottom: 0 }]}>
                                  {p.tags.map((tag, idx) => (
                                    <View key={`${p.id}-admin-tag-${idx}`} style={styles.operationTagPill}>
                                      <Text style={styles.operationTagText}>🏷️ {tag}</Text>
                                    </View>
                                  ))}
                                </View>
                              )}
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

                            <Text style={{ color: '#cbd5e1', fontSize: 12, marginBottom: 6, marginTop: 4 }}>Categoría de la Idea:</Text>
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

                            {renderTagSelector(editItemTags, setEditItemTags, "Etiquetas (Plataforma / Tipo de Operación):")}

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
                              <TouchableOpacity style={[styles.cancelBtn, { flex: 1 }]} onPress={() => { setEditingItem(null); setCustomTagInput(''); }}>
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

                            <Text style={{ color: '#cbd5e1', fontSize: 12, marginBottom: 6, marginTop: 4 }}>Categoría de la Idea:</Text>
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

                            {renderTagSelector(newIdeaTags, setNewIdeaTags, "Etiquetas (Plataforma / Tipo de Operación):")}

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
                                {Array.isArray(i.tags) && i.tags.length > 0 && (
                                  <View style={[styles.operationTagsRow, { marginTop: 6, marginBottom: 0 }]}>
                                    {i.tags.map((tag, idx) => (
                                      <View key={`${i.id}-admin-tag-${idx}`} style={styles.operationTagPill}>
                                        <Text style={styles.operationTagText}>🏷️ {tag}</Text>
                                      </View>
                                    ))}
                                  </View>
                                )}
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

                    {adminTab === 'users' && (
                      <View>
                        <Text style={styles.adminFormHeading}>Crear usuario administrador</Text>
                        <Text style={{ color: '#94a3b8', fontSize: 12, marginBottom: 14 }}>
                          El nuevo usuario podrá iniciar sesión y gestionar el mismo portafolio.
                        </Text>
                        <TextInput
                          placeholder="Usuario (3-32 caracteres)"
                          placeholderTextColor="#64748b"
                          value={newAdminUsername}
                          onChangeText={setNewAdminUsername}
                          autoCapitalize="none"
                          autoCorrect={false}
                          autoComplete="username"
                          accessibilityLabel="Nombre del nuevo usuario"
                          style={styles.formInput}
                        />
                        <TextInput
                          placeholder="Contraseña (mínimo 14 caracteres)"
                          placeholderTextColor="#64748b"
                          value={newAdminPassword}
                          onChangeText={setNewAdminPassword}
                          secureTextEntry
                          autoCapitalize="none"
                          autoComplete="new-password"
                          accessibilityLabel="Contraseña del nuevo usuario"
                          style={styles.formInput}
                        />
                        <TextInput
                          placeholder="Confirmar contraseña"
                          placeholderTextColor="#64748b"
                          value={newAdminPasswordConfirm}
                          onChangeText={setNewAdminPasswordConfirm}
                          secureTextEntry
                          autoCapitalize="none"
                          autoComplete="new-password"
                          accessibilityLabel="Confirmación de contraseña del nuevo usuario"
                          style={styles.formInput}
                        />
                        <TouchableOpacity
                          style={[styles.loginActionBtn, isCreatingAdmin && { opacity: 0.6 }]}
                          onPress={handleCreateAdminUser}
                          disabled={isCreatingAdmin}
                          accessibilityRole="button"
                        >
                          <Text style={styles.loginActionBtnText}>
                            {isCreatingAdmin ? "Creando usuario..." : "Crear usuario"}
                          </Text>
                        </TouchableOpacity>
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
    backgroundColor: '#070b14',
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
  mobileStack: {
    flexDirection: 'column',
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
  mobileFullWidth: {
    width: '100%',
    minWidth: 0,
    flexBasis: '100%',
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
    paddingHorizontal: 24,
    paddingVertical: 14,
    backgroundColor: '#090f1c',
    borderBottomWidth: 1,
    borderBottomColor: '#1a2638',
    gap: 8,
  },
  navbarMobile: {
    alignItems: 'flex-start',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  brandContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  brandContainerMobile: {
    width: '100%',
  },
  brandBadge: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: '#112330',
    borderWidth: 1,
    borderColor: '#2dd4bf',
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandBadgeText: {
    color: '#5eead4',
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
  navLinksMobile: {
    width: '100%',
  },
  socialNavBtn: {
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: '#101b29',
    borderWidth: 1,
    borderColor: '#253548',
  },
  socialNavBtnText: {
    color: '#d1d9e4',
    fontSize: 12,
    fontWeight: '600',
  },
  navSectionBtn: {
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: 'rgba(45, 212, 191, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(45, 212, 191, 0.3)',
  },
  navSectionBtnText: {
    color: '#5eead4',
    fontSize: 12,
    fontWeight: '700',
  },
  scrollContent: {
    paddingHorizontal: 28,
    paddingBottom: 80,
    paddingTop: 20,
    maxWidth: 1360,
    alignSelf: 'center',
    width: '100%',
    alignItems: 'center',
  },
  scrollContentMobile: {
    paddingHorizontal: 12,
    paddingTop: 12,
    paddingBottom: 48,
  },

  // =========================================================================
  // ESTILOS CARTELERA / BILLBOARD HEADER
  // =========================================================================
  billboardContainer: {
    marginTop: 10,
    marginBottom: 42,
    backgroundColor: '#0b1321',
    borderRadius: 26,
    borderWidth: 1,
    borderColor: '#1c2a3b',
    padding: 28,
    width: '100%',
    overflow: 'hidden',
  },
  billboardContainerMobile: {
    marginTop: 4,
    marginBottom: 28,
    borderRadius: 18,
    padding: 16,
  },
  billboardGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 24,
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  billboardGridMobile: {
    flexDirection: 'column',
    gap: 18,
  },

  // COLUMNA DE LA FOTO Y BOTÓN CSV
  billboardPosterCol: {
    width: '32%',
    minWidth: 250,
    maxWidth: 360,
    alignSelf: 'center',
    alignItems: 'center',
  },
  billboardPosterColMobile: {
    width: '100%',
    minWidth: 0,
    maxWidth: '100%',
  },
  billboardPosterFrame: {
    width: '100%',
    height: 390,
    borderRadius: 22,
    overflow: 'hidden',
    backgroundColor: '#1e293b',
    position: 'relative',
    borderWidth: 1,
    borderColor: '#2b4350',
  },
  billboardPosterFrameMobile: {
    height: 330,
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
    flex: 1,
    minWidth: 260,
    paddingTop: 8,
  },
  billboardDetailsColMobile: {
    width: '100%',
    minWidth: 0,
    flexBasis: '100%',
    paddingTop: 0,
  },
  sectionPillTag: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(45, 212, 191, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(45, 212, 191, 0.35)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    marginBottom: 12,
  },
  sectionPillTagText: {
    color: '#5eead4',
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  billboardMainTitle: {
    color: '#f2f7fa',
    fontSize: 40,
    fontWeight: '900',
    lineHeight: 48,
    letterSpacing: -0.8,
    marginBottom: 16,
  },
  billboardMainTitleMobile: {
    fontSize: 30,
    lineHeight: 36,
    letterSpacing: -0.4,
  },
  heroRoleText: {
    color: '#7c91a8',
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 0.25,
    marginBottom: 14,
  },
  heroCtaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 20,
  },
  heroPrimaryCta: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 11,
    backgroundColor: '#5eead4',
  },
  heroPrimaryCtaText: {
    color: '#06211f',
    fontSize: 13,
    fontWeight: '800',
  },
  heroSecondaryCta: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 11,
    borderWidth: 1,
    borderColor: '#2b4350',
    backgroundColor: '#101b29',
  },
  heroSecondaryCtaText: {
    color: '#d4e3e7',
    fontSize: 13,
    fontWeight: '700',
  },
  billboardBioText: {
    color: '#a9b7c8',
    fontSize: 15,
    lineHeight: 25,
    marginBottom: 22,
  },
  heroTechRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 20,
  },
  heroTechChip: {
    backgroundColor: '#111e2a',
    borderWidth: 1,
    borderColor: '#253c47',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  heroTechChipText: {
    color: '#b8d4d4',
    fontSize: 12,
    fontWeight: '700',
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
    backgroundColor: '#101c28',
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: '#233745',
    marginBottom: 20,
  },
  experienceMetricHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  experienceNumber: {
    color: '#5eead4',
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
  englishSummaryCard: {
    backgroundColor: '#0c1629',
    borderRadius: 10,
    padding: 16,
    borderWidth: 1,
    borderColor: '#1e3a5f',
    marginBottom: 20,
  },
  englishSummaryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 8,
    flexWrap: 'wrap',
  },
  englishBadge: {
    backgroundColor: '#0369a1',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  englishBadgeText: {
    color: '#ffffff',
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  englishSummaryRole: {
    color: '#38bdf8',
    fontSize: 13,
    fontWeight: '600',
  },
  englishSummaryText: {
    color: '#94a3b8',
    fontSize: 13,
    lineHeight: 20,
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
    backgroundColor: '#14b8a6',
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 11,
  },
  primaryActionBtnText: {
    color: '#061412',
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
  sectionContainerMobile: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 28,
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
  ideaFullWidthCardMobile: {
    padding: 16,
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
  ideaCardHeaderMobile: {
    alignItems: 'flex-start',
    flexDirection: 'column',
    gap: 10,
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
  ideaCardFooterMobile: {
    alignItems: 'stretch',
    flexDirection: 'column',
    gap: 8,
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
    alignSelf: 'center',
    width: 8,
    height: 8,
    marginTop: 16,
    marginBottom: 8,
    borderRadius: 4,
    backgroundColor: '#0284c7',
    opacity: 0.65,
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
  tagFilterPillBtn: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: '#131d31',
    borderWidth: 1,
    borderColor: '#312e81',
  },
  tagFilterPillBtnActive: {
    backgroundColor: '#6d28d9',
    borderColor: '#a78bfa',
  },
  tagFilterPillText: {
    color: '#c4b5fd',
    fontSize: 11,
    fontWeight: '600',
  },
  tagFilterPillTextActive: {
    color: '#ffffff',
    fontWeight: 'bold',
  },
  operationTagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 10,
  },
  operationTagPill: {
    backgroundColor: 'rgba(139, 92, 246, 0.16)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(167, 139, 250, 0.45)',
  },
  operationTagText: {
    color: '#ddd6fe',
    fontSize: 11,
    fontWeight: 'bold',
  },
  tagSelectorContainer: {
    backgroundColor: '#0b1120',
    borderRadius: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: '#1e293b',
    marginBottom: 12,
  },
  tagSelectorLabel: {
    color: '#cbd5e1',
    fontSize: 12,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  tagSelectorHint: {
    color: '#64748b',
    fontSize: 11,
    fontStyle: 'italic',
    marginBottom: 8,
  },
  selectedTagsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 10,
  },
  selectedTagChip: {
    backgroundColor: '#6d28d9',
    borderWidth: 1,
    borderColor: '#a78bfa',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  selectedTagChipText: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: 'bold',
  },
  suggestedTagsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 10,
  },
  suggestedTagChip: {
    backgroundColor: '#131d31',
    borderWidth: 1,
    borderColor: '#334155',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
  },
  suggestedTagChipActive: {
    backgroundColor: 'rgba(139, 92, 246, 0.25)',
    borderColor: '#a78bfa',
  },
  suggestedTagChipText: {
    color: '#94a3b8',
    fontSize: 11,
    fontWeight: '600',
  },
  suggestedTagChipTextActive: {
    color: '#e9d5ff',
    fontWeight: 'bold',
  },
  customTagInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  addCustomTagBtn: {
    backgroundColor: '#7c3aed',
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 6,
  },
  addCustomTagBtnText: {
    color: '#ffffff',
    fontSize: 12,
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
  projectsGridMobile: {
    flexDirection: 'column',
    gap: 12,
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
  modalBoxMobile: {
    maxHeight: '94%',
    borderRadius: 12,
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
