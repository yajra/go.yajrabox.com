// Each key is a module root under go.yajrabox.com. Subpackages share its repository.
export default new Map([
  ["acl", {
    name: "ACL",
    repository: "yajra/laravel-acl-go",
    description: "Manage roles and permissions, then authorize requests in your application.",
  }],
  ["address", {
    name: "Address",
    repository: "yajra/laravel-address-go",
    description: "Look up Philippine regions, provinces, cities and barangays using PSA geographic codes.",
  }],
  ["datatables", {
    name: "DataTables",
    repository: "yajra/laravel-datatables-go",
    description: "Search, sort and paginate database results for DataTables on the server.",
  }],
  ["oracle", {
    name: "Oracle",
    repository: "yajra/laravel-oracle-go",
    description: "Query Oracle databases, manage schemas and call PL/SQL routines from Laravel for Go.",
  }],
  ["sqlloader", {
    name: "SQL Loader",
    repository: "yajra/laravel-sql-loader-go",
    description: "Bulk load CSV files and rows into Oracle tables with SQL*Loader.",
  }],
]);
