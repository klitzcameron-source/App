import { useState, useEffect } from 'react';
import ImageUpload from '../components/ImageUpload';
import LoadingSpinner from '../components/LoadingSpinner';
import { getSelfPhotos, uploadSelfPhoto, deleteSelfPhoto, getClosetItems, getOutfits } from '../api/client';

export default function ProfilePage() {
  const [selfPhotos, setSelfPhotos] = useState([]);
  const [stats, setStats] = useState({ closet: 0, outfits: 0, favorites: 0 });
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const [photos, closet, outfits] = await Promise.all([
        getSelfPhotos(),
        getClosetItems(),
        getOutfits(),
      ]);
      setSelfPhotos(photos);
      setStats({
        closet: closet.length,
        outfits: outfits.length,
        favorites: outfits.filter((o) => o.favorite).length,
      });
    } catch (err) {
      console.error('Failed to load profile:', err);
    } finally {
      setLoading(false);
    }
  }

  async function handleUploadSelfie(file) {
    setUploading(true);
    try {
      await uploadSelfPhoto(file);
      const photos = await getSelfPhotos();
      setSelfPhotos(photos);
    } catch (err) {
      console.error('Upload failed:', err);
      alert('Upload failed: ' + err.message);
    } finally {
      setUploading(false);
    }
  }

  async function handleDeleteSelfie(id) {
    if (!confirm('Delete this photo?')) return;
    try {
      await deleteSelfPhoto(id);
      setSelfPhotos((prev) => prev.filter((p) => p.id !== id));
    } catch (err) {
      console.error('Delete failed:', err);
    }
  }

  if (loading) return <LoadingSpinner message="Loading profile..." />;

  return (
    <div className="space-y-6 fade-in">
      <h2 className="text-lg font-semibold">Profile</h2>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'Closet Items', value: stats.closet },
          { label: 'Outfits', value: stats.outfits },
          { label: 'Favorites', value: stats.favorites },
        ].map((s) => (
          <div key={s.label} className="bg-surface-900 rounded-xl p-3 text-center">
            <p className="text-xl font-semibold text-accent">{s.value}</p>
            <p className="text-[10px] text-surface-500 mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Self photos */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <p className="text-xs font-medium text-surface-400 uppercase tracking-wider">My Photos</p>
        </div>

        <ImageUpload
          label="Upload a full-body photo"
          onUpload={handleUploadSelfie}
        />
        {uploading && <p className="text-xs text-surface-500 text-center">Uploading...</p>}

        {selfPhotos.length > 0 && (
          <div className="grid grid-cols-3 gap-2">
            {selfPhotos.map((photo) => (
              <div key={photo.id} className="relative group aspect-[3/4] rounded-xl overflow-hidden bg-surface-900">
                <img
                  src={`/uploads/selfies/${photo.filename}`}
                  alt="Self photo"
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
                <button
                  onClick={() => handleDeleteSelfie(photo.id)}
                  className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-black/50 flex items-center justify-center
                    opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <svg className="w-3.5 h-3.5 text-white/80" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
