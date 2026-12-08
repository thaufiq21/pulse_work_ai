import { useEffect, useState } from "react";
import axios from "axios";
import { useSearchParams } from "react-router";
import UserForm from "./UserForm";

const API_URL = "http://localhost:3000/api/users";

const User = () => {
  const [searchParams] = useSearchParams();
  const query = (searchParams.get("q") ?? "").trim().toLowerCase();
  const [users, setUsers] = useState([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    axios
      .get(API_URL)
      .then(({ data }) => setUsers(data))
      .catch((requestError) =>
        setError(
          requestError.response?.data?.message ??
            "Unable to load users. Check that the API server is running."
        )
      )
      .finally(() => setLoading(false));
  }, []);

  const closeForm = () => {
    setEditingUser(null);
    setIsFormOpen(false);
  };

  const handleSave = async (formData) => {
    try {
      if (editingUser) {
        const { data } = await axios.put(
          `${API_URL}/${editingUser.id}`,
          formData
        );

        setUsers((items) =>
          items.map((item) =>
            item.id === data.Updateduser.id ? data.Updateduser : item
          )
        );
      } else {
        const { data } = await axios.post(API_URL, formData);
        setUsers(data);
      }

      closeForm();
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ?? "Unable to save the user."
      );
    }
  };

  const handleDelete = async (user) => {
    if (!window.confirm(`Delete "${user.username}"?`)) return;

    try {
      const { data } = await axios.delete(`${API_URL}/${user.id}`);
      setUsers(data.users);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ?? "Unable to delete the user."
      );
    }
  };

  const filteredUsers = users.filter((user) =>
    [user.username, user.email, user.phonenumber].some((value) =>
      String(value ?? "").toLowerCase().includes(query)
    )
  );

  return (
    <main className="w-full px-[52px] py-9 max-lg:px-8 max-sm:px-4">
      <div className="mb-7 flex items-center justify-between gap-4">
        <h1 className="text-[28px] font-semibold text-[#203b5e]">Users</h1>

        {!isFormOpen && (
          <button
            type="button"
            onClick={() => {
              setEditingUser(null);
              setIsFormOpen(true);
            }}
            className="rounded-xl bg-[#203b5e] px-9 py-4 text-sm font-bold text-white transition hover:bg-[#182f4d]"
          >
            + New User
          </button>
        )}
      </div>

      {error && (
        <p role="alert" className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}

      {isFormOpen && (
        <UserForm
          key={editingUser?.id ?? "new"}
          user={editingUser}
          onSubmit={handleSave}
          onCancel={closeForm}
        />
      )}

      {!isFormOpen && (
        loading ? (
          <p className="text-sm text-zinc-600">Loading users...</p>
        ) : filteredUsers.length ? (
          <div className="grid grid-cols-1 gap-[18px] md:grid-cols-[repeat(2,minmax(0,404px))]">
            {filteredUsers.map((user) => (
              <article
                key={user.id}
                className="flex min-h-[182px] flex-col rounded-xl border-2 border-[#aab5c5] bg-white p-[18px]"
              >
                <h2 className="mb-4 text-[17px] font-semibold text-[#242424]">
                  {user.username}
                </h2>
                <p className="mb-3 break-all text-[15px] text-[#7b8796]">
                  {user.email}
                </p>
                <p className="mt-auto text-[15px] text-[#7b8796]">
                  {user.phonenumber}
                </p>

                <div className="mt-3 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingUser(user);
                      setIsFormOpen(true);
                    }}
                    className="rounded-md border border-[#cbd2dc] px-3 py-1.5 text-[13px] text-[#536579] transition hover:bg-slate-50"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(user)}
                    className="rounded-md border border-red-200 px-3 py-1.5 text-[13px] text-red-700 transition hover:bg-red-50"
                  >
                    Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          !error && (
            <p className="text-sm text-zinc-600">
              {users.length ? "No users match your search." : "No users yet."}
            </p>
          )
        )
      )}
    </main>
  );
};

export default User;
