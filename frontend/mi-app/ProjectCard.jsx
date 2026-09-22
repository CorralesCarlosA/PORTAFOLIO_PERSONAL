import React, { useRef, useState} from 'react';
import { StyleSheet, Text, View, Image, Pressable, Animated, Linking } from 'react-native';

const API_URL = process.env.EXPO_PUBLIC_API_URL || 'https://backend-portafolio-41qp.onrender.com';

export default function ProjectCard({ project, onSelect, onVote }) {
  const [imageError, setImageError] = useState(false);

  const scale = useRef(new Animated.Value(1)).current;

  if (!project) return null;

  const handleHoverIn = () => {
    Animated.spring(scale, { toValue: 1.03, useNativeDriver: false }).start();
  };

  const handleHoverOut = () => {
    Animated.spring(scale, { toValue: 1, useNativeDriver: false }).start();
  };

  const rawUrl = project?.image_url ? project.image_url.trim() : '';
  const previewImage = (!imageError && rawUrl.length > 0)
    ? rawUrl
    : (project?.media && project.media.length > 0 && project.media[0].file_path.startsWith('http'))
      ? project.media[0].file_path
      : "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=800&q=80";

  return (
    <Pressable
      onHoverIn={handleHoverIn}
      onHoverOut={handleHoverOut}
      onPress={() => onSelect && onSelect(project)}
      style={styles.pressableContainer}
    >
      <Animated.View style={[styles.projectCard, { transform: [{ scale }] }]}>
        <View style={styles.cardImageContainer}>
          <Image
            source={{ uri: previewImage }}
            style={styles.cardImage}
            resizeMode="cover"
            onError={() => setImageError(true)}
          />
          <View style={styles.categoryBadgeOnCard}>
            <Text style={styles.categoryBadgeText}>{project.category_name || "General"}</Text>
          </View>
        </View>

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

          <View style={styles.techStackContainer}>
            {(project.technologies || []).map((t, idx) => (
              <View key={idx} style={styles.techTag}>
                <Text style={styles.techName}>{t.name}</Text>
              </View>
            ))}
          </View>
        </View>
        {/* TRAYECTORIA CV EN COLUMNA IZQUIERDA (GARANTIZADA) */}


        <View style={styles.cardFooter}>
          <Pressable
            style={styles.voteBadge}
            onPress={(e) => {
              e.stopPropagation && e.stopPropagation();
              onVote && onVote(project.id);
            }}
          >
            <Text style={styles.voteBadgeText}>Votos: {project.votes_count || 0}</Text>
          </Pressable>

          <View style={{ flexDirection: 'row', gap: 8 }}>
            {project.live_url ? (
              <Pressable
                style={[styles.detailBtn, { backgroundColor: '#10b981' }]}
                onPress={(e) => {
                  e.stopPropagation && e.stopPropagation();
                  Linking.openURL(project.live_url);
                }}
              >
                <Text style={styles.detailBtnText}>Visitar</Text>
              </Pressable>
            ) : (
              <View style={[styles.detailBtn, { backgroundColor: '#334155' }]}>
                <Text style={[styles.detailBtnText, { color: '#94a3b8' }]}>En desarrollo</Text>
              </View>
            )}
          </View>
        </View>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pressableContainer: {
    // Garantiza exactamente 4 por fila sin sobrepasar el contenedor
    width: '24%',
    minWidth: 250,
    maxWidth: 360,
    marginVertical: 8,
  },
  projectCard: {
    width: '100%',
    backgroundColor: '#1e293b',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#334155',
    overflow: 'hidden',
    flexDirection: 'column',
    justifyContent: 'space-between',
  },

  cardImageContainer: {
    height: 170,
    width: '100%',
    position: 'relative',
    backgroundColor: '#0f172a',
  },
  cardImage: {
    width: '100%',
    height: '100%',
  },
  categoryBadgeOnCard: {
    position: 'absolute',
    top: 12,
    left: 12,
    backgroundColor: 'rgba(15, 23, 42, 0.85)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  categoryBadgeText: {
    color: '#38bdf8',
    fontSize: 11,
    fontWeight: 'bold',
  },
  cardBody: {
    padding: 18,
    flex: 1,
  },
  cardTitle: {
    color: '#f8fafc',
    fontSize: 17,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  cardDesc: {
    color: '#94a3b8',
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 10,
  },
  impactBox: {
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    borderLeftWidth: 3,
    borderLeftColor: '#10b981',
    paddingHorizontal: 10,
    paddingVertical: 8,
    marginBottom: 14,
    borderRadius: 4,
  },
  impactText: {
    color: '#10b981',
    fontSize: 12,
    fontWeight: '600',
  },
  techStackContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  techTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0f172a',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    gap: 4,
  },
  techName: {
    color: '#cbd5e1',
    fontSize: 11,
    fontWeight: '500',
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: '#334155',
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
  },
  voteBadge: {
    backgroundColor: '#0f172a',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#334155',
  },
  voteBadgeText: {
    color: '#10b981',
    fontSize: 12,
    fontWeight: 'bold',
  },
  detailBtn: {
    backgroundColor: '#38bdf8',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
  },
  detailBtnText: {
    color: '#0f172a',
    fontSize: 12,
    fontWeight: 'bold',
  },
});