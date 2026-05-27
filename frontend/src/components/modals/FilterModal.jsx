const FilterModal = ({}) =>
          <Modal
        title="Filter"
        onClose={() => setShowFilterModal(false)}
        isOpen={showFilterModal}
        footer={
          <div>
            <div style={styles.footerButtonsDiv}>
              <button
                onClick={() => setShowFilterModal(false)}
                style={buttonStyleSecondary}
              >
                Cancel
              </button>
              <button onClick={() => resetFilter()} style={buttonStylePrimary}>
                Reset
              </button>
              <button
                onClick={() => handleFilter()}
                style={{
                  ...buttonStylePrimary,
                  backgroundColor: COLORS.action3,
                }}
              >
                Apply
              </button>
            </div>
          </div>
        }
      >
        <div>
          <FormField label="User Name">
            <input
              name={fieldNames.usernameFilter}
              style={inputStyle}
              value={filtersData.usernameFilter}
              onChange={handleFilterChange}
            />
          </FormField>
          <FormField label="Operation type">
            {console.log(operationOptions)}
            <SearchableSelect
              name="operation"
              list={operationOptions}
              value={filters.operationFilter}
              onChange={handleFilterChange}
            />
          </FormField>
        </div>
      </Modal>