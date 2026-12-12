import { useState } from "react";
import { useNavigate } from "react-router";

const AddAddress = () => {

  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const [form, setForm] = useState({
    name: "",
    phone: "",
    street: "",
    city: "",
    pincode: ""
  });

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const saveAddress = async (e) => {

    e.preventDefault();

    try {

      await fetch(`http://${import.meta.env.VITE_API_BASE_URL}/profile/address`,{
        method:"POST",
        headers:{
          "Content-Type":"application/json",
          Authorization:`Bearer ${token}`
        },
        body:JSON.stringify({
          ...form,
          isDefault:false
        })
      });

      navigate("/profile");

    } catch(err){
      console.log(err);
    }

  };

  return (

    <div className="max-w-lg mx-auto px-6 py-10">

      <h1 className="text-2xl font-bold mb-6 text-center">
        Add New Address
      </h1>

      <form
        onSubmit={saveAddress}
        className="bg-white shadow rounded-xl p-6 space-y-4"
      >

        <input
          name="name"
          placeholder="Address Label (Home / Office)"
          className="border p-2 w-full rounded"
          value={form.name}
          onChange={handleChange}
          required
        />

        <input
          name="phone"
          placeholder="Phone Number"
          className="border p-2 w-full rounded"
          value={form.phone}
          onChange={handleChange}
          required
        />

        <input
          name="street"
          placeholder="Street Address"
          className="border p-2 w-full rounded"
          value={form.street}
          onChange={handleChange}
          required
        />

        <input
          name="city"
          placeholder="City"
          className="border p-2 w-full rounded"
          value={form.city}
          onChange={handleChange}
          required
        />

        <input
          name="pincode"
          placeholder="Pincode"
          className="border p-2 w-full rounded"
          value={form.pincode}
          onChange={handleChange}
          required
        />

        <button
          type="submit"
          className="w-full bg-black text-white py-2 rounded hover:bg-gray-800"
        >
          Save Address
        </button>

      </form>

    </div>
  );
};

export default AddAddress;