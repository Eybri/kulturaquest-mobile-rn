import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  StyleSheet,
  Text,
  TouchableOpacity,
  Dimensions,
  Alert,
  ActivityIndicator,
  TextInput,
  Modal,
  FlatList,
} from 'react-native';
import MapView, { Marker, Circle, Callout } from 'react-native-maps';
import * as Location from 'expo-location';
import { Ionicons, MaterialIcons, FontAwesome5 } from '@expo/vector-icons';
import * as Linking from 'expo-linking';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { StatusBar } from 'expo-status-bar';

const { width, height } = Dimensions.get('window');

// Philippines museum database
const PHILIPPINES_MUSEUMS = [
  { id: 'nm1', name: 'National Museum of the Philippines', lat: 14.5895, lng: 120.9777, city: 'Manila', type: 'National Museum' },
  { id: 'nm2', name: 'National Museum of Fine Arts', lat: 14.5895, lng: 120.9777, city: 'Manila', type: 'Art Museum' },
  { id: 'nm3', name: 'National Museum of Natural History', lat: 14.5895, lng: 120.9777, city: 'Manila', type: 'Natural History' },
  { id: 'ay1', name: 'Ayala Museum', lat: 14.5547, lng: 121.0244, city: 'Makati', type: 'Art Museum' },
  { id: 'mt1', name: 'Metropolitan Museum of Manila', lat: 14.5611, lng: 121.0315, city: 'Manila', type: 'Art Museum' },
  { id: 'yh1', name: 'Yuchengco Museum', lat: 14.5547, lng: 121.0244, city: 'Makati', type: 'Art Museum' },
  { id: 'vs1', name: 'Vargas Museum', lat: 14.6537, lng: 121.0685, city: 'Quezon City', type: 'Art Museum' },
  { id: 'lm1', name: 'Lopez Museum', lat: 14.5626, lng: 121.0339, city: 'Pasig', type: 'Art Museum' },
  { id: 'bm1', name: 'Bahay Tsinoy', lat: 14.5895, lng: 120.9777, city: 'Manila', type: 'Cultural Museum' },
  { id: 'cm1', name: 'Casa Manila', lat: 14.5895, lng: 120.9777, city: 'Manila', type: 'Historical Museum' },
  { id: 'fm1', name: 'Fort Santiago Museum', lat: 14.5914, lng: 120.9756, city: 'Manila', type: 'Historical Museum' },
  { id: 'mm1', name: 'Malacañang Museum', lat: 14.5994, lng: 120.9942, city: 'Manila', type: 'Historical Museum' },
  { id: 'bm2', name: 'Bencab Museum', lat: 16.4023, lng: 120.5960, city: 'Baguio', type: 'Art Museum' },
  { id: 'cm2', name: 'Cebu Heritage Monument', lat: 10.2937, lng: 123.9015, city: 'Cebu', type: 'Historical Museum' },
  { id: 'dm1', name: 'Davao Museum', lat: 7.0731, lng: 125.6128, city: 'Davao', type: 'Cultural Museum' },
  { id: 'im1', name: 'Iloilo Museum', lat: 10.6958, lng: 122.5649, city: 'Iloilo', type: 'Cultural Museum' },
  { id: 'vm1', name: 'Vigan Museum', lat: 17.5747, lng: 120.3869, city: 'Vigan', type: 'Historical Museum' },
  { id: 'pm1', name: 'Palawan Museum', lat: 9.7368, lng: 118.7340, city: 'Puerto Princesa', type: 'Cultural Museum' },
  { id: 'tm1', name: 'Tacloban Museum', lat: 11.2421, lng: 125.0066, city: 'Tacloban', type: 'Historical Museum' },
  { id: 'zm1', name: 'Zamboanga Museum', lat: 6.9214, lng: 122.0790, city: 'Zamboanga', type: 'Cultural Museum' },
];

const MAP_TYPES = [
  { key: 'standard', name: 'Standard', icon: '🗺️' },
  { key: 'satellite', name: 'Satellite', icon: '🛰️' },
  { key: 'hybrid', name: 'Hybrid', icon: '🌍' },
  { key: 'terrain', name: 'Terrain', icon: '⛰️' },
];

const MuseumExplorer = () => {
  const [location, setLocation] = useState(null);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [museums, setMuseums] = useState([]);
  const [allMuseums, setAllMuseums] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedMuseum, setSelectedMuseum] = useState(null);
  const [searchRadius, setSearchRadius] = useState(5000);
  const [showSettings, setShowSettings] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [showMapTypes, setShowMapTypes] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [mapType, setMapType] = useState('standard');
  const [errorMsg, setErrorMsg] = useState(null);
  const [showPhilippinesMuseums, setShowPhilippinesMuseums] = useState(false);
  const mapRef = useRef(null);

  useEffect(() => {
    getCurrentLocation();
    loadPhilippinesMuseums();
  }, []);

  const getCurrentLocation = async () => {
    try {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setErrorMsg('Permission to access location was denied');
        return;
      }

      setLoading(true);
      let locationResult = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });
      
      const coords = {
        latitude: locationResult.coords.latitude,
        longitude: locationResult.coords.longitude,
      };
      
      setLocation(coords);
      setSelectedLocation(coords);
      await fetchNearbyMuseums(coords.latitude, coords.longitude);
      
    } catch (error) {
      console.error('Error getting location:', error);
      setErrorMsg('Failed to get current location');
    } finally {
      setLoading(false);
    }
  };

  const loadPhilippinesMuseums = () => {
    const philippinesMuseums = PHILIPPINES_MUSEUMS.map(museum => ({
      id: museum.id,
      name: museum.name,
      latitude: museum.lat,
      longitude: museum.lng,
      type: museum.type,
      description: `${museum.type} in ${museum.city}`,
      city: museum.city,
      distance: 0,
    }));
    setAllMuseums(philippinesMuseums);
  };

  const fetchNearbyMuseums = async (lat, lon, radius = searchRadius) => {
    setLoading(true);
    try {
      const overpassQuery = `
        [out:json][timeout:25];
        (
          node["tourism"="museum"](around:${radius},${lat},${lon});
          way["tourism"="museum"](around:${radius},${lat},${lon});
          node["tourism"="gallery"](around:${radius},${lat},${lon});
          way["tourism"="gallery"](around:${radius},${lat},${lon});
          node["amenity"="arts_centre"](around:${radius},${lat},${lon});
          way["amenity"="arts_centre"](around:${radius},${lat},${lon});
        );
        out center meta;
      `;

      const response = await fetch('https://overpass-api.de/api/interpreter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: `data=${encodeURIComponent(overpassQuery)}`,
      });

      const data = await response.json();
      
      const museumData = data.elements?.map((element, index) => {
        const elementLat = element.lat || element.center?.lat;
        const elementLon = element.lon || element.center?.lon;
        
        if (!elementLat || !elementLon) return null;
        
        return {
          id: element.id || `museum_${index}`,
          name: element.tags?.name || 'Unknown Museum',
          latitude: elementLat,
          longitude: elementLon,
          type: element.tags?.museum || element.tags?.tourism || 'museum',
          description: element.tags?.description || `${element.tags?.tourism || 'Museum'}`,
          website: element.tags?.website,
          phone: element.tags?.phone,
          opening_hours: element.tags?.opening_hours,
          distance: calculateDistance(elementLat, elementLon, lat, lon),
        };
      }).filter(Boolean) || [];

      // Add Philippines museums within radius
      const nearbyPhilippinesMuseums = allMuseums.filter(museum => {
        const distance = calculateDistance(museum.latitude, museum.longitude, lat, lon);
        return distance <= radius / 1000;
      }).map(museum => ({
        ...museum,
        distance: calculateDistance(museum.latitude, museum.longitude, lat, lon),
      }));

      const combinedMuseums = [...museumData, ...nearbyPhilippinesMuseums];
      combinedMuseums.sort((a, b) => a.distance - b.distance);
      
      setMuseums(combinedMuseums);
      
    } catch (error) {
      console.error('Error fetching museums:', error);
      Alert.alert('Error', 'Failed to fetch museum data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  };

  const handleSearch = async (query) => {
    if (!query.trim()) {
      setSearchResults([]);
      return;
    }

    setLoading(true);
    try {
      // Search locations using Nominatim with proper error handling
      const locationResponse = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=5&countrycodes=ph`,
        {
          headers: {
            'User-Agent': 'MuseumExplorer/1.0',
          },
        }
      );

      let locationData = [];
      
      // Check if response is OK and contains JSON
      if (locationResponse.ok) {
        const responseText = await locationResponse.text();
        try {
          // Only parse if it looks like JSON
          if (responseText.trim().startsWith('[') || responseText.trim().startsWith('{')) {
            locationData = JSON.parse(responseText);
          } else {
            console.warn('Non-JSON response from Nominatim:', responseText.substring(0, 100));
          }
        } catch (parseError) {
          console.warn('Failed to parse Nominatim response:', parseError.message);
        }
      }

      // Search museums
      const museumResults = allMuseums.filter(museum =>
        museum.name.toLowerCase().includes(query.toLowerCase()) ||
        museum.city.toLowerCase().includes(query.toLowerCase()) ||
        museum.type.toLowerCase().includes(query.toLowerCase())
      );

      const combinedResults = [
        ...locationData.map(item => ({
          type: 'location',
          id: `loc_${item.place_id}`,
          name: item.display_name,
          latitude: parseFloat(item.lat),
          longitude: parseFloat(item.lon),
        })),
        ...museumResults.map(museum => ({
          type: 'museum',
          ...museum,
        }))
      ];

      setSearchResults(combinedResults);
    } catch (error) {
      console.error('Search error:', error);
      // Still show museum results even if location search fails
      const museumResults = allMuseums.filter(museum =>
        museum.name.toLowerCase().includes(query.toLowerCase()) ||
        museum.city.toLowerCase().includes(query.toLowerCase()) ||
        museum.type.toLowerCase().includes(query.toLowerCase())
      );
      
      setSearchResults(museumResults.map(museum => ({
        type: 'museum',
        ...museum,
      })));
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSelect = async (item) => {
    if (item.type === 'location') {
      setSelectedLocation({ latitude: item.latitude, longitude: item.longitude });
      setShowSearch(false);
      setSearchQuery('');
      setSearchResults([]);
      
      if (mapRef.current) {
        mapRef.current.animateToRegion({
          latitude: item.latitude,
          longitude: item.longitude,
          latitudeDelta: 0.05,
          longitudeDelta: 0.05,
        });
      }
      
      await fetchNearbyMuseums(item.latitude, item.longitude);
    } else {
      setSelectedMuseum(item);
      setShowSearch(false);
      setSearchQuery('');
      setSearchResults([]);
      
      if (mapRef.current) {
        mapRef.current.animateToRegion({
          latitude: item.latitude,
          longitude: item.longitude,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        });
      }
    }
  };

  const showAllPhilippinesMuseums = () => {
    setMuseums(allMuseums);
    setShowPhilippinesMuseums(true);
    
    if (mapRef.current && allMuseums.length > 0) {
      mapRef.current.animateToRegion({
        latitude: 14.5995,
        longitude: 120.9842,
        latitudeDelta: 8,
        longitudeDelta: 8,
      });
    }
  };

  const handleMapPress = async (event) => {
    const { latitude, longitude } = event.nativeEvent.coordinate;
    setSelectedLocation({ latitude, longitude });
    await Haptics.selectionAsync();
    
    Alert.alert(
      'New Location Selected',
      'Search for museums near this location?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Search', onPress: () => fetchNearbyMuseums(latitude, longitude) },
      ]
    );
  };

  const handleMarkerPress = async (museum) => {
    setSelectedMuseum(museum);
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    
    if (mapRef.current) {
      mapRef.current.animateToRegion({
        latitude: museum.latitude,
        longitude: museum.longitude,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      });
    }
  };

  const handleNavigatePress = () => {
    if (selectedMuseum && (selectedLocation || location)) {
      const currentLoc = selectedLocation || location;
      const url = `https://www.google.com/maps/dir/?api=1&origin=${currentLoc.latitude},${currentLoc.longitude}&destination=${selectedMuseum.latitude},${selectedMuseum.longitude}&travelmode=driving`;
      Linking.openURL(url);
    }
  };

  const getMarkerIcon = (type) => {
    if (type?.includes('art') || type?.includes('Art')) return '🎨';
    if (type?.includes('history') || type?.includes('Historical')) return '🏛️';
    if (type?.includes('natural') || type?.includes('Natural')) return '🌿';
    if (type?.includes('cultural') || type?.includes('Cultural')) return '🎭';
    return '🏛️';
  };

  const renderMapTypeModal = () => (
    <Modal visible={showMapTypes} animationType="slide" transparent>
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>Map Type</Text>
          
          <View style={styles.mapTypeContainer}>
            {MAP_TYPES.map((type) => (
              <TouchableOpacity
                key={type.key}
                style={[
                  styles.mapTypeButton,
                  mapType === type.key && styles.activeMapType
                ]}
                onPress={() => {
                  setMapType(type.key);
                  setShowMapTypes(false);
                }}
              >
                <Text style={styles.mapTypeIcon}>{type.icon}</Text>
                <Text style={[
                  styles.mapTypeText,
                  mapType === type.key && styles.activeMapTypeText
                ]}>
                  {type.name}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <TouchableOpacity
            style={[styles.modalButton, styles.cancelButton]}
            onPress={() => setShowMapTypes(false)}
          >
            <Text style={styles.modalButtonText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );

  const renderSearchModal = () => (
    <Modal visible={showSearch} animationType="slide">
      <View style={styles.searchContainer}>
        <View style={styles.searchHeader}>
          <TextInput
            style={styles.searchInput}
            placeholder="Search locations or museums..."
            value={searchQuery}
            onChangeText={(text) => {
              setSearchQuery(text);
              handleSearch(text);
            }}
            autoFocus
          />
          <TouchableOpacity onPress={() => setShowSearch(false)}>
            <Ionicons name="close" size={24} color="#666" />
          </TouchableOpacity>
        </View>
        
        <FlatList
          data={searchResults}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.searchResultItem}
              onPress={() => handleSearchSelect(item)}
            >
              <Text style={styles.searchResultType}>
                {item.type === 'location' ? '📍' : getMarkerIcon(item.type)}
              </Text>
              <View style={styles.searchResultText}>
                <Text style={styles.searchResultName}>{item.name}</Text>
                <Text style={styles.searchResultDescription}>
                  {item.type === 'location' ? 'Location' : `${item.type} • ${item.city || ''}`}
                </Text>
              </View>
            </TouchableOpacity>
          )}
          ListEmptyComponent={
            searchQuery ? (
              <Text style={styles.noResults}>No results found</Text>
            ) : (
              <Text style={styles.searchHint}>Start typing to search...</Text>
            )
          }
        />
      </View>
    </Modal>
  );

  const renderMuseumCard = () => {
    if (!selectedMuseum) return null;

    return (
      <View style={styles.museumCard}>
        <LinearGradient colors={['#667eea', '#764ba2']} style={styles.cardGradient}>
          <View style={styles.cardHeader}>
            <Text style={styles.museumName}>{selectedMuseum.name}</Text>
            <TouchableOpacity onPress={() => setSelectedMuseum(null)}>
              <Ionicons name="close" size={24} color="white" />
            </TouchableOpacity>
          </View>
          
          <Text style={styles.museumType}>
            {getMarkerIcon(selectedMuseum.type)} {selectedMuseum.type}
          </Text>
          
          {selectedMuseum.distance > 0 && (
            <Text style={styles.museumDistance}>
              📍 {selectedMuseum.distance.toFixed(2)} km away
            </Text>
          )}

          <View style={styles.cardActions}>
            <TouchableOpacity style={styles.actionButton} onPress={handleNavigatePress}>
              <MaterialIcons name="directions" size={20} color="white" />
              <Text style={styles.actionButtonText}>Directions</Text>
            </TouchableOpacity>

            {selectedMuseum.website && (
              <TouchableOpacity
                style={styles.actionButton}
                onPress={() => Linking.openURL(selectedMuseum.website)}
              >
                <MaterialIcons name="web" size={20} color="white" />
                <Text style={styles.actionButtonText}>Website</Text>
              </TouchableOpacity>
            )}
          </View>
        </LinearGradient>
      </View>
    );
  };

  const renderSettingsModal = () => (
    <Modal visible={showSettings} animationType="slide" transparent>
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>Settings</Text>
          
          <Text style={styles.settingLabel}>Search Radius: {searchRadius/1000} km</Text>
          <View style={styles.radiusButtons}>
            {[1000, 2000, 5000, 10000, 20000].map((radius) => (
              <TouchableOpacity
                key={radius}
                style={[styles.radiusButton, searchRadius === radius && styles.activeButton]}
                onPress={() => setSearchRadius(radius)}
              >
                <Text style={styles.buttonText}>{radius/1000}km</Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.modalActions}>
            <TouchableOpacity
              style={styles.modalButton}
              onPress={() => {
                setShowSettings(false);
                const searchLoc = selectedLocation || location;
                if (searchLoc) {
                  fetchNearbyMuseums(searchLoc.latitude, searchLoc.longitude);
                }
              }}
            >
              <Text style={styles.modalButtonText}>Apply & Search</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[styles.modalButton, styles.cancelButton]}
              onPress={() => setShowSettings(false)}
            >
              <Text style={styles.modalButtonText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );

  if (errorMsg) {
    return (
      <View style={styles.errorContainer}>
        <FontAwesome5 name="exclamation-triangle" size={50} color="#ff4757" />
        <Text style={styles.errorText}>{errorMsg}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={getCurrentLocation}>
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      
      {loading && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color="#667eea" />
          <Text style={styles.loadingText}>Loading...</Text>
        </View>
      )}

      {(selectedLocation || location) && (
        <MapView
          ref={mapRef}
          style={styles.map}
          mapType={mapType}
          initialRegion={{
            latitude: (selectedLocation || location).latitude,
            longitude: (selectedLocation || location).longitude,
            latitudeDelta: 0.05,
            longitudeDelta: 0.05,
          }}
          showsUserLocation={true}
          onPress={handleMapPress}
        >
          {selectedLocation && !showPhilippinesMuseums && (
            <Circle
              center={selectedLocation}
              radius={searchRadius}
              strokeColor="rgba(102, 126, 234, 0.5)"
              fillColor="rgba(102, 126, 234, 0.1)"
              strokeWidth={2}
            />
          )}

          {museums.map((museum) => (
            <Marker
              key={museum.id}
              coordinate={{ latitude: museum.latitude, longitude: museum.longitude }}
              onPress={() => handleMarkerPress(museum)}
            >
              <View style={styles.marker}>
                <Text style={styles.markerText}>{getMarkerIcon(museum.type)}</Text>
              </View>
              <Callout tooltip>
                <View style={styles.callout}>
                  <Text style={styles.calloutTitle}>{museum.name}</Text>
                  <Text style={styles.calloutDescription}>
                    {museum.distance > 0 ? `${museum.distance.toFixed(2)} km • ` : ''}{museum.type}
                  </Text>
                </View>
              </Callout>
            </Marker>
          ))}

          {selectedLocation && (
            <Marker coordinate={selectedLocation} pinColor="red" />
          )}
        </MapView>
      )}

      <View style={styles.controls}>
        <TouchableOpacity style={styles.controlButton} onPress={() => setShowSearch(true)}>
          <Ionicons name="search" size={24} color="white" />
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.controlButton} onPress={() => setShowMapTypes(true)}>
          <MaterialIcons name="map" size={24} color="white" />
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.controlButton} onPress={showAllPhilippinesMuseums}>
          <FontAwesome5 name="flag" size={20} color="white" />
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.controlButton} onPress={() => setShowSettings(true)}>
          <Ionicons name="settings" size={24} color="white" />
        </TouchableOpacity>

        <TouchableOpacity style={styles.controlButton} onPress={getCurrentLocation}>
          <MaterialIcons name="my-location" size={24} color="white" />
        </TouchableOpacity>
      </View>

      {museums.length > 0 && (
        <View style={styles.countBadge}>
          <Text style={styles.countText}>{museums.length} museums found</Text>
        </View>
      )}

      {renderMuseumCard()}
      {renderSettingsModal()}
      {renderSearchModal()}
      {renderMapTypeModal()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fa' },
  map: { width, height },
  loadingOverlay: {
    position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.9)', justifyContent: 'center',
    alignItems: 'center', zIndex: 1000,
  },
  loadingText: { marginTop: 10, fontSize: 16, color: '#667eea', fontWeight: '600' },
  marker: {
    backgroundColor: '#667eea', padding: 8, borderRadius: 20, borderColor: '#fff',
    borderWidth: 3, shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3, shadowRadius: 4, elevation: 5,
  },
  markerText: { fontSize: 16 },
  callout: {
    backgroundColor: 'white', padding: 10, borderRadius: 8,
    minWidth: 150, maxWidth: 200,
  },
  calloutTitle: { fontWeight: 'bold', fontSize: 14, marginBottom: 2 },
  calloutDescription: { fontSize: 12, color: '#666' },
  controls: { position: 'absolute', top: 50, right: 20, zIndex: 1000 },
  controlButton: {
    backgroundColor: '#667eea', width: 50, height: 50, borderRadius: 25,
    justifyContent: 'center', alignItems: 'center', marginBottom: 10,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3, shadowRadius: 4, elevation: 5,
  },
  countBadge: {
    position: 'absolute', top: 50, left: 20, backgroundColor: 'rgba(0, 0, 0, 0.7)',
    paddingHorizontal: 15, paddingVertical: 8, borderRadius: 20, zIndex: 1000,
  },
  countText: { color: 'white', fontSize: 14, fontWeight: '600' },
  museumCard: {
    position: 'absolute', bottom: 20, left: 20, right: 20,
    borderRadius: 15, overflow: 'hidden', elevation: 10,
  },
  cardGradient: { padding: 20 },
  cardHeader: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'flex-start', marginBottom: 10,
  },
  museumName: { fontSize: 20, fontWeight: 'bold', color: 'white', flex: 1, marginRight: 10 },
  museumType: { fontSize: 16, color: 'rgba(255, 255, 255, 0.9)', marginBottom: 5, fontWeight: '600' },
  museumDistance: { fontSize: 14, color: 'rgba(255, 255, 255, 0.8)', marginBottom: 15 },
  cardActions: { flexDirection: 'row', justifyContent: 'space-around' },
  actionButton: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 15, paddingVertical: 10, borderRadius: 20, minWidth: 80, justifyContent: 'center',
  },
  actionButtonText: { color: 'white', marginLeft: 5, fontWeight: '600', fontSize: 12 },
  searchContainer: { flex: 1, backgroundColor: 'white', paddingTop: 50 },
  searchHeader: {
    flexDirection: 'row', alignItems: 'center', padding: 15,
    borderBottomWidth: 1, borderBottomColor: '#eee',
  },
  searchInput: { flex: 1, fontSize: 16, paddingVertical: 10, paddingHorizontal: 15 },
  searchResultItem: {
    flexDirection: 'row', alignItems: 'center', padding: 15,
    borderBottomWidth: 1, borderBottomColor: '#eee',
  },
  searchResultType: { fontSize: 20, marginRight: 15 },
  searchResultText: { flex: 1 },
  searchResultName: { fontSize: 16, fontWeight: '600', color: '#333' },
  searchResultDescription: { fontSize: 14, color: '#666', marginTop: 2 },
  noResults: { textAlign: 'center', fontSize: 16, color: '#666', marginTop: 50 },
  searchHint: { textAlign: 'center', fontSize: 16, color: '#999', marginTop: 50 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.5)', justifyContent: 'center', alignItems: 'center' },
  modalContent: { backgroundColor: 'white', padding: 20, borderRadius: 15, width: width * 0.9 },
  modalTitle: { fontSize: 24, fontWeight: 'bold', textAlign: 'center', marginBottom: 20, color: '#333' },
  settingLabel: { fontSize: 16, fontWeight: '600', marginBottom: 10, color: '#333' },
  radiusButtons: { flexDirection: 'row', justifyContent: 'space-around', marginBottom: 20 },
  radiusButton: { paddingHorizontal: 15, paddingVertical: 10, borderRadius: 20, backgroundColor: '#f0f0f0' },
  activeButton: { backgroundColor: '#667eea' },
  buttonText: { color: '#333', fontWeight: '600' },
  modalActions: { flexDirection: 'row', justifyContent: 'space-around' },
  modalButton: { backgroundColor: '#667eea', paddingHorizontal: 30, paddingVertical: 15, borderRadius: 25, flex: 1, marginHorizontal: 5 },
  cancelButton: { backgroundColor: '#95a5a6' },
  modalButtonText: { color: 'white', textAlign: 'center', fontWeight: '600', fontSize: 16 },
  errorContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  errorText: { fontSize: 18, color: '#ff4757', textAlign: 'center', marginVertical: 20, fontWeight: '600' },
  retryButton: { backgroundColor: '#667eea', paddingHorizontal: 30, paddingVertical: 15, borderRadius: 25 },
  retryButtonText: { color: 'white', fontSize: 16, fontWeight: '600' },
});

export default MuseumExplorer;