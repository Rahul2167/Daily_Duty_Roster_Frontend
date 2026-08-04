import React, { useState } from "react";
import { Table, Form, Pagination, InputGroup } from "react-bootstrap";
import { FaSearch, FaSort, FaSortUp, FaSortDown } from "react-icons/fa";
import EmptyState from "./Common/EmptyState";

const DataTable = ({
  columns,
  data = [],
  searchable = true,
  searchPlaceholder = "Search records...",
  itemsPerPage = 5,
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [sortConfig, setSortConfig] = useState({ key: null, direction: "asc" });

  // Filtering
  const filteredData = data.filter((row) => {
    if (!searchTerm) return true;
    return Object.values(row).some((val) =>
      String(val).toLowerCase().includes(searchTerm.toLowerCase())
    );
  });

  // Sorting
  const sortedData = [...filteredData].sort((a, b) => {
    if (!sortConfig.key) return 0;
    const aVal = a[sortConfig.key] ?? "";
    const bVal = b[sortConfig.key] ?? "";

    if (aVal < bVal) return sortConfig.direction === "asc" ? -1 : 1;
    if (aVal > bVal) return sortConfig.direction === "asc" ? 1 : -1;
    return 0;
  });

  // Pagination
  const totalPages = Math.ceil(sortedData.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const currentSlice = sortedData.slice(startIndex, startIndex + itemsPerPage);

  const handleSort = (key) => {
    if (!key) return;
    let direction = "asc";
    if (sortConfig.key === key && sortConfig.direction === "asc") {
      direction = "desc";
    }
    setSortConfig({ key, direction });
  };

  return (
    <div className="w-100">
      {searchable && (
        <div className="d-flex justify-content-between align-items-center mb-3">
          <InputGroup style={{ maxWidth: "320px" }}>
            <InputGroup.Text className="bg-body text-muted border-end-0">
              <FaSearch />
            </InputGroup.Text>
            <Form.Control
              type="text"
              placeholder={searchPlaceholder}
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              className="border-start-0 ps-0 shadow-none"
            />
          </InputGroup>
          <div className="small text-muted fw-semibold">
            Total Records: <span className="text-police-navy fw-bold">{filteredData.length}</span>
          </div>
        </div>
      )}

      {currentSlice.length === 0 ? (
        <EmptyState
          title="No Matching Records"
          message={searchTerm ? `No results found for "${searchTerm}".` : "No data available."}
        />
      ) : (
        <>
          <div className="table-responsive rounded-3 shadow-sm border">
            <Table hover className="table-police mb-0 align-middle">
              <thead>
                <tr>
                  {columns.map((col, idx) => (
                    <th
                      key={idx}
                      onClick={() => col.sortable && handleSort(col.key)}
                      style={{ cursor: col.sortable ? "pointer" : "default" }}
                    >
                      <div className="d-flex align-items-center gap-1">
                        {col.header}
                        {col.sortable && (
                          <span className="opacity-75">
                            {sortConfig.key === col.key ? (
                              sortConfig.direction === "asc" ? (
                                <FaSortUp />
                              ) : (
                                <FaSortDown />
                              )
                            ) : (
                              <FaSort />
                            )}
                          </span>
                        )}
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {currentSlice.map((row, rowIdx) => (
                  <tr key={row.id || rowIdx}>
                    {columns.map((col, colIdx) => (
                      <td key={colIdx}>
                        {col.render ? col.render(row) : row[col.key]}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </Table>
          </div>

          {totalPages > 1 && (
            <div className="d-flex flex-column flex-sm-row justify-content-between align-items-center mt-3 gap-2">
              <span className="small text-muted">
                Showing {startIndex + 1} to {Math.min(startIndex + itemsPerPage, filteredData.length)} of {filteredData.length} entries
              </span>
              <Pagination className="mb-0 size-sm">
                <Pagination.Prev
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                />
                {[...Array(totalPages)].map((_, i) => (
                  <Pagination.Item
                    key={i + 1}
                    active={i + 1 === currentPage}
                    onClick={() => setCurrentPage(i + 1)}
                  >
                    {i + 1}
                  </Pagination.Item>
                ))}
                <Pagination.Next
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
                />
              </Pagination>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default DataTable;
