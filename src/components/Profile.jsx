import { useNavigate } from "react-router";
import { useEffect, useState, useCallback } from "react";
import {
  ShoppingBag,
  ShoppingCart,
  LogOut,
  User,
  MapPin,
  Camera,
  Edit
} from "lucide-react";

import Cropper from "react-easy-crop";

const Profile = () => {

  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const [user, setUser] = useState(null);
  const [editMode, setEditMode] = useState(false);

  const [form, setForm] = useState({
    name: "",
    phone: ""
  });

  /* ================= IMAGE CROP STATES ================= */

  const [imageSrc, setImageSrc] = useState(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);

  /* ================= FETCH PROFILE ================= */

  const fetchProfile = async () => {
    if (!token) return;

    try {
      const res = await fetch(`http://${import.meta.env.VITE_API_BASE_URL}/profile`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      if (res.status === 401) {
        localStorage.removeItem("token");
        navigate("/login");
        return;
      }

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }

      const data = await res.json();

      setUser(data);

      setForm({
        name: data.name || "",
        phone: data.phone || ""
      });

    } catch (err) {
      console.log(err);
      if (err.message && err.message.includes("401")) {
        localStorage.removeItem("token");
        navigate("/login");
      }
    }
  };

  useEffect(() => {
    if (token) fetchProfile();
  }, [token]);

  /* ================= DELETE ADDRESS ================= */

  const deleteAddress = async (id) => {

    await fetch(`http://${import.meta.env.VITE_API_BASE_URL}/profile/address/${id}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    fetchProfile();

  };

  /* ================= SET DEFAULT ADDRESS ================= */

  const setDefault = async (id) => {

    await fetch(`http://${import.meta.env.VITE_API_BASE_URL}/profile/address/default/${id}`, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    fetchProfile();

  };

  /* ================= SELECT IMAGE ================= */

  const uploadAvatar = (e) => {

    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();

    reader.onload = () => {
      setImageSrc(reader.result);
    };

    reader.readAsDataURL(file);

  };

  /* ================= CROP COMPLETE ================= */

  const onCropComplete = useCallback((_, croppedPixels) => {
    setCroppedAreaPixels(croppedPixels);
  }, []);

  const createImage = (url) =>
    new Promise((resolve, reject) => {
      const img = new Image();
      img.src = url;
      img.onload = () => resolve(img);
      img.onerror = reject;
    });

  /* ================= SAVE CROPPED IMAGE ================= */

  const getCroppedImg = async () => {

    const image = await createImage(imageSrc);

    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");

    canvas.width = croppedAreaPixels.width;
    canvas.height = croppedAreaPixels.height;

    ctx.drawImage(
      image,
      croppedAreaPixels.x,
      croppedAreaPixels.y,
      croppedAreaPixels.width,
      croppedAreaPixels.height,
      0,
      0,
      croppedAreaPixels.width,
      croppedAreaPixels.height
    );

    canvas.toBlob(async (blob) => {

      const formData = new FormData();
      formData.append("avatar", blob);

      const res = await fetch(`http://${import.meta.env.VITE_API_BASE_URL}/profile/avatar`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`
        },
        body: formData
      });

      const data = await res.json();

      setUser(data);
      setImageSrc(null);

    }, "image/jpeg");

  };

  /* ================= UPDATE PROFILE ================= */

  const updateProfile = async () => {

    const res = await fetch(`http://${import.meta.env.VITE_API_BASE_URL}/profile`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify(form)
    });

    if (res.status === 401) {
      localStorage.removeItem("token");
      navigate("/login");
      return;
    }

    const data = await res.json();

    setUser(data);
    setEditMode(false);

  };

  /* ================= LOGOUT ================= */

  const logout = () => {
    localStorage.clear();
    navigate("/login");
  };

  if (!user) return <p className="text-center mt-20">Loading...</p>;

  return (

    <div className="max-w-6xl mx-auto px-6 py-10">

      <h1 className="text-3xl font-bold text-center mb-10">
        My Profile
      </h1>

      {/* PROFILE CARD */}

      <div className="bg-white rounded-xl shadow-md p-6 flex items-center gap-6 mb-10">

        <div className="relative">

          {user.avatar ? (
            <img
              src={user.avatar}
              alt="avatar"
              className="w-20 h-20 rounded-full object-cover"
            />
          ) : (
            <div className="w-20 h-20 bg-gray-200 rounded-full flex items-center justify-center">
              <User size={36} />
            </div>
          )}

          <label className="absolute bottom-0 right-0 bg-black text-white p-1.5 rounded-full cursor-pointer">

            <Camera size={14} />

            <input
              type="file"
              accept="image/*"
              onChange={uploadAvatar}
              className="hidden"
            />

          </label>

        </div>

        <div>

          <div className="flex items-center gap-3">
            <p className="text-lg font-semibold">{user.name}</p>

            <button
              onClick={() => setEditMode(true)}
              className="text-blue-600 flex items-center gap-1 text-sm"
            >
              <Edit size={14}/> Edit
            </button>
          </div>

          <p className="text-gray-500">{user.email}</p>

        </div>

      </div>

      {/* SAVED ADDRESSES */}

      <div className="bg-white p-6 rounded-xl shadow">

        <h2 className="text-lg font-semibold flex items-center gap-2 mb-4">
          <MapPin size={18}/> Saved Addresses
        </h2>

        {(!user.addresses || user.addresses.length === 0) && (
          <p className="text-gray-500">No address added</p>
        )}

        {user.addresses && user.addresses.map((addr)=>(
          <div
            key={addr._id}
            className="border rounded-lg p-4 mb-4"
          >

            <p className="font-semibold">{addr.name}</p>
            <p>{addr.street}</p>
            <p>{addr.city} - {addr.pincode}</p>
            <p>Phone: {addr.phone}</p>

            <div className="flex gap-4 mt-2">

              {addr.isDefault && (
                <span className="text-green-600 text-sm">
                  Default Address
                </span>
              )}

              {!addr.isDefault && (
                <button
                  onClick={()=>setDefault(addr._id)}
                  className="text-blue-600 text-sm"
                >
                  Set Default
                </button>
              )}

              <button
                onClick={()=>deleteAddress(addr._id)}
                className="text-red-500 text-sm"
              >
                Delete
              </button>

            </div>

          </div>
        ))}

        <button
          className="bg-black text-white px-4 py-2 rounded mt-2"
          onClick={()=>navigate("/add-address")}
        >
          Add New Address
        </button>

      </div>

      {/* DASHBOARD */}

      <div className="grid grid-cols-3 gap-6 mt-10">

        <div
          onClick={() => navigate("/orders")}
          className="bg-white p-6 rounded-xl shadow cursor-pointer text-center hover:shadow-lg"
        >
          <ShoppingBag className="mx-auto mb-2" />
          My Orders
        </div>

        <div
          onClick={() => navigate("/cart")}
          className="bg-white p-6 rounded-xl shadow cursor-pointer text-center hover:shadow-lg"
        >
          <ShoppingCart className="mx-auto mb-2" />
          My Cart
        </div>

        <div
          onClick={logout}
          className="bg-white p-6 rounded-xl shadow cursor-pointer text-center hover:shadow-lg"
        >
          <LogOut className="mx-auto mb-2 text-red-500" />
          Logout
        </div>

      </div>

      {/* EDIT PROFILE MODAL */}

      {editMode && (

        <div className="fixed inset-0 bg-black/40 flex items-center justify-center">

          <div className="bg-white p-6 rounded-xl w-[400px]">

            <h2 className="text-xl font-semibold mb-4">
              Edit Profile
            </h2>

            <input
              className="border p-2 w-full mb-3"
              value={form.name}
              onChange={(e)=>
                setForm({...form,name:e.target.value})
              }
            />

            <input
              className="border p-2 w-full mb-3"
              placeholder="Phone"
              value={form.phone}
              onChange={(e)=>
                setForm({...form,phone:e.target.value})
              }
            />

            <div className="flex justify-end gap-3">

              <button
                onClick={()=>setEditMode(false)}
                className="border px-4 py-2"
              >
                Cancel
              </button>

              <button
                onClick={updateProfile}
                className="bg-black text-white px-4 py-2"
              >
                Save
              </button>

            </div>

          </div>

        </div>

      )}

      {/* IMAGE CROP MODAL */}

      {imageSrc && (

        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">

          <div className="bg-white p-6 rounded-xl w-[400px]">

            <div className="relative h-[300px]">

              <Cropper
                image={imageSrc}
                crop={crop}
                zoom={zoom}
                aspect={1}
                onCropChange={setCrop}
                onZoomChange={setZoom}
                onCropComplete={onCropComplete}
              />

            </div>

            <input
              type="range"
              min="1"
              max="3"
              step="0.1"
              value={zoom}
              onChange={(e)=>setZoom(e.target.value)}
              className="w-full mt-4"
            />

            <div className="flex justify-end gap-3 mt-4">

              <button
                onClick={()=>setImageSrc(null)}
                className="px-4 py-2 border rounded"
              >
                Cancel
              </button>

              <button
                onClick={getCroppedImg}
                className="px-4 py-2 bg-black text-white rounded"
              >
                Save
              </button>

            </div>

          </div>

        </div>

      )}

    </div>

  );

};

export default Profile;