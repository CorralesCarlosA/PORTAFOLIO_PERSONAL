import React, { useRef, useState } from 'react';
import { StyleSheet, Text, View, Image, Pressable, Animated, Linking, useWindowDimensions } from 'react-native';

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

export default function ProjectCard({ project, onSelect }) {
  const { width: viewportWidth } = useWindowDimensions();
  const isMobile = viewportWidth < 720;
  const [imageError, setImageError] = useState(false);
  const scale = useRef(new Animated.Value(1)).current;

  if (!project) return null;

  const handleHoverIn = () => {
    Animated.spring(scale, { toValue: 1.02, useNativeDriver: false }).start();
  };

  const handleHoverOut = () => {
    Animated.spring(scale, { toValue: 1, useNativeDriver: false }).start();
  };

  const rawImage = project?.image_url || (project?.media && project.media.length > 0 ? project.media[0].file_path : '');
  const resolvedImage = resolveImageUrl(rawImage);
  const fallbackImage = `${API_URL}/uploads/cubicaje_swagger.svg`;
  const displayImage = (!imageError && resolvedImage) ? resolvedImage : fallbackImage;

  const isIdea = Boolean(project.is_idea);
  const hasLiveUrl = Boolean(project.live_url && project.live_url.trim().length > 0);
  const hasRepoUrl = Boolean(project.repository_url && project.repository_url.trim().length > 0);
  const hasArchitecture = Boolean(project.architecture_image_url && project.architecture_image_url.trim().length > 0);

  return (
    <Pressable
      onHoverIn={handleHoverIn}
      onHoverOut={handleHoverOut}
      onPress={() => onSelect && onSelect(project)}
      style={[styles.pressableContainer, isMobile && styles.pressableContainerMobile]}
    >
      <Animated.View style={[styles.projectCard, isMobile && styles.projectCardMobile, { transform: [{ scale }] }]}>
        {/* IMAGEN DE PORTADA */}
        <View style={[styles.cardImageContainer, isMobile && styles.cardImageContainerMobile]}>
          <Image
            source={{ uri: displayImage }}
            style={styles.cardImage}
            resizeMode="cover"
            onError={() => setImageError(true)}
          />

          {/* INSIGNIA DE CATEGORÍA */}
          <View style={styles.categoryBadgeOnCard}>
            <Text style={styles.categoryBadgeText}>{project.category_name || "General"}</Text>
          </View>

          {/* INSIGNIA DE ESTADO: OPERATIVO O EN FASE DE DISEÑO */}
          <View style={[styles.statusBadgeOnCard, { backgroundColor: isIdea ? '#1e3a8a' : '#065f46' }]}>
            <Text style={[styles.statusBadgeText, { color: isIdea ? '#93c5fd' : '#a7f3d0' }]}>
              {isIdea ? '💡 En Fase de Diseño' : '🚀 Proyecto Operativo'}
            </Text>
          </View>
        </View>

        {/* CONTENIDO DE LA TARJETA */}
        <View style={styles.cardBody}>
          <Text style={styles.cardTitle}>{project.title}</Text>
          <Text style={styles.cardDesc} numberOfLines={3}>
            {project.description}
          </Text>

          {project.impact_statement ? (
            <View style={styles.impactBox}>
              <Text style={styles.impactText} numberOfLines={2}>
                🎯 {project.impact_statement}
              </Text>
            </View>
          ) : null}

          {/* BADGES DE RECURSOS DISPONIBLES */}
          <View style={styles.resourceTagsRow}>
            {hasLiveUrl && (
              <View style={styles.resourceTagLive}>
                <Text style={styles.resourceTagLiveText}>🌐 Demo en Vivo</Text>
              </View>
            )}
            {hasArchitecture && (
              <View style={styles.resourceTagArch}>
                <Text style={styles.resourceTagArchText}>📐 Diagrama Arq.</Text>
              </View>
            )}
            {project.lessons_learned && project.lessons_learned.trim().length > 0 && (
              <View style={styles.resourceTagLessons}>
                <Text style={styles.resourceTagLessonsText}>💡 Retos & Aprendizaje</Text>
              </View>
            )}
          </View>

          {/* ETIQUETAS DE PLATAFORMA / TIPO DE OPERACIÓN */}
          {Array.isArray(project.tags) && project.tags.length > 0 && (
            <View style={styles.operationTagsRow}>
              {project.tags.map((tag, idx) => (
                <View key={idx} style={styles.operationTagPill}>
                  <Text style={styles.operationTagText}>🏷️ {tag}</Text>
                </View>
              ))}
            </View>
          )}

          {/* TECNOLOGÍAS */}
          <View style={styles.techStackContainer}>
            {(project.technologies || []).map((t, idx) => (
              <View key={idx} style={styles.techTag}>
                <Text style={styles.techName}>{t.name}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* PIE DE TARJETA CON BOTONES DE ACCIÓN */}
        <View style={styles.cardFooter}>
          <View style={[styles.actionButtonsContainer, isMobile && styles.actionButtonsContainerMobile]}>
            {/* BOTÓN REPOSITORIO GITHUB */}
            {hasRepoUrl && (
              <Pressable
                style={styles.repoBtn}
                onPress={(e) => {
                  e.stopPropagation && e.stopPropagation();
                  openSafeUrl(project.repository_url);
                }}
              >
                <Text style={styles.repoBtnText}>GitHub</Text>
              </Pressable>
            )}

            {/* BOTÓN PROYECTO EN VIVO / DEMO */}
            {hasLiveUrl ? (
              <Pressable
                style={styles.liveBtn}
                onPress={(e) => {
                  e.stopPropagation && e.stopPropagation();
                  openSafeUrl(project.live_url);
                }}
              >
                <Text style={styles.liveBtnText}>🌐 En Vivo</Text>
              </Pressable>
            ) : null}

            {/* BOTÓN VER DETALLES */}
            <Pressable
              style={styles.detailBtn}
              onPress={(e) => {
                e.stopPropagation && e.stopPropagation();
                onSelect && onSelect(project);
              }}
            >
              <Text style={styles.detailBtnText}>Ver Detalles →</Text>
            </Pressable>
          </View>
        </View>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pressableContainer: {
    width: '31.5%',
    minWidth: 260,
    maxWidth: 420,
    marginVertical: 10,
  },
  pressableContainerMobile: {
    width: '100%',
    minWidth: 0,
    maxWidth: '100%',
    marginVertical: 0,
  },
  projectCard: {
    width: '100%',
    backgroundColor: '#0e1724',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#1e3040',
    overflow: 'hidden',
    flexDirection: 'column',
    justifyContent: 'space-between',
  },
  projectCardMobile: {
    borderRadius: 14,
  },
  cardImageContainer: {
    height: 210,
    width: '100%',
    position: 'relative',
    backgroundColor: '#0f172a',
  },
  cardImageContainerMobile: {
    height: 170,
  },
  cardImage: {
    width: '100%',
    height: '100%',
  },
  categoryBadgeOnCard: {
    position: 'absolute',
    top: 10,
    left: 10,
    backgroundColor: 'rgba(15, 23, 42, 0.88)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.3)',
  },
  categoryBadgeText: {
    color: '#38bdf8',
    fontSize: 11,
    fontWeight: 'bold',
  },
  statusBadgeOnCard: {
    position: 'absolute',
    top: 10,
    right: 10,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
  },
  statusBadgeText: {
    fontSize: 11,
    fontWeight: 'bold',
  },
  cardBody: {
    padding: 16,
    flex: 1,
  },
  cardTitle: {
    color: '#eff7f8',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
    lineHeight: 22,
  },
  cardDesc: {
    color: '#a3b1c2',
    fontSize: 13,
    lineHeight: 19,
    marginBottom: 10,
  },
  impactBox: {
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    borderLeftWidth: 3,
    borderLeftColor: '#10b981',
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginBottom: 10,
    borderRadius: 4,
  },
  impactText: {
    color: '#34d399',
    fontSize: 12,
    fontWeight: '600',
  },
  resourceTagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 10,
  },
  resourceTagLive: {
    backgroundColor: 'rgba(16, 185, 129, 0.2)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.4)',
  },
  resourceTagLiveText: {
    color: '#6ee7b7',
    fontSize: 10,
    fontWeight: 'bold',
  },
  resourceTagArch: {
    backgroundColor: 'rgba(56, 189, 248, 0.15)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.3)',
  },
  resourceTagArchText: {
    color: '#7dd3fc',
    fontSize: 10,
    fontWeight: 'bold',
  },
  resourceTagLessons: {
    backgroundColor: 'rgba(245, 158, 11, 0.15)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.3)',
  },
  resourceTagLessonsText: {
    color: '#fcd34d',
    fontSize: 10,
    fontWeight: 'bold',
  },
  techStackContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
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
    fontSize: 10,
    fontWeight: 'bold',
  },
  techTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0f172a',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  techName: {
    color: '#cbd5e1',
    fontSize: 11,
    fontWeight: '500',
  },
  cardFooter: {
    flexDirection: 'column',
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#1d2d3d',
    backgroundColor: 'rgba(8, 15, 25, 0.72)',
  },
  voteBadge: {
    backgroundColor: '#0f172a',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#334155',
    alignSelf: 'flex-start',
  },
  voteBadgeText: {
    color: '#fbbf24',
    fontSize: 11,
    fontWeight: 'bold',
  },
  actionButtonsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    alignItems: 'center',
  },
  actionButtonsContainerMobile: {
    width: '100%',
  },
  repoBtn: {
    backgroundColor: '#334155',
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#475569',
  },
  repoBtnText: {
    color: '#e2e8f0',
    fontSize: 11,
    fontWeight: 'bold',
  },
  liveBtn: {
    backgroundColor: '#0f766e',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 6,
  },
  liveBtnText: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: 'bold',
  },
  detailBtn: {
    backgroundColor: '#0284c7',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 6,
    marginLeft: 'auto',
  },
  detailBtnText: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: 'bold',
  },
});
