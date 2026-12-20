const Unauthorized = () => {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-100">
      <div className="rounded-xl bg-white p-10 text-center shadow-md">
        <h1 className="mb-3 text-3xl font-bold text-red-600">
          Access Denied
        </h1>

        <p className="text-gray-600">
          You do not have permission to access this page.
        </p>
      </div>
    </div>
  );
};

export default Unauthorized;