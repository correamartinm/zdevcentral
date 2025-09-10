sap.ui.define(
  [
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/FilterOperator",
    "sap/base/util/uid",
    "sap/ui/comp/valuehelpdialog/ValueHelpDialog",
  ],
  function (Controller, FilterOperator, uid, ValueHelpDialog) {
    "use strict";

    let oPrefilters = [],
      oSorters = [];

    /** * Genera los filtros desde el metadata.
     * @param {object} dialogMetadata - La metadata del diálogo con los filtros del usuario.
     * @returns {Array} Un array de filtros de SAPUI5.
     */
    
    const getFiltersFromMetadata = function (dialogMetadata) {
      const filters = [];
      // Se asegura que la metadata y las columnas existan antes de iterar.
      if (dialogMetadata && dialogMetadata.columns) {
        for (let columnId in dialogMetadata.columns) {
          const conditions =
            dialogMetadata.columns[columnId].filterValues || [];
          for (let cond of conditions) {
            if (cond.values && cond.values.length > 0) {
              filters.push(
                new sap.ui.model.Filter(
                  columnId,
                  FilterOperator[cond.operator] || FilterOperator.Contains,
                  cond.values[0],
                  cond.values[1]
                )
              );
            }
          }
        }
      }
      return filters;
    };

    /** * Busca la descripción de un registro en la tabla.
     * @param {sap.ui.table.Table|sap.m.Table} table - La instancia de la tabla.
     * @param {string} keyField - El nombre del campo clave.
     * @param {string} descField - El nombre del campo de descripción.
     * @param {any} keyValue - El valor de la clave a buscar.
     * @returns {string|null} La descripción encontrada o null.
     */
    const findDescriptionInTable = function (
      table,
      keyField,
      descField,
      keyValue
    ) {
      try {
        if (!table) return null;
        const binding =
          table.getBinding &&
          (table.bindRows
            ? table.getBinding("rows")
            : table.getBinding("items"));
        if (binding && binding.getContexts) {
          const length =
            typeof binding.getLength === "function"
              ? binding.getLength()
              : 1000;
          const contexts = binding.getContexts(0, length);
          for (const ctx of contexts) {
            if (!ctx) continue;
            const obj = ctx.getObject ? ctx.getObject() : null;
            if (obj && obj[keyField] == keyValue) {
              return obj[descField] || null;
            }
          }
        }
      } catch (e) {
        return null;
      }
      return null;
    };

    /** * Añade filtros dinámicamente.
     * @param {Array} filters - El array de filtros a añadir.
     */
    ValueHelpDialog.prototype.cgAddFilters = function (filters) {
      filters.forEach((filter) => {
        if (filter.values) {
          const path = filter.path;
          const filterField = this.dialogMetadata.columns[path].filterField;
          filterField.setConditions([filter]);
          this.dialogMetadata.columns[path].filterValues.push(filter);
          this.getFilterBar().fireSearch();
        }
      });
    };

    return Controller.extend("AdvanceHelpDialog", {
      /**
       * Abre el diálogo de ayuda de valor.
       * @param {object} oVhdObject - Objeto de configuración del diálogo.
       */
      open: async function (oVhdObject) {
        const oDialog = await this._createValueHelp(oVhdObject);
        oVhdObject.View.addDependent(oDialog);
        this._applyFilters(oDialog); // Llama al método para aplicar filtros iniciales
        oDialog.open();
      },

      /**
       * Aplica los pre-filtros y filtros del usuario al binding de la tabla.
       * @param {sap.ui.comp.valuehelpdialog.ValueHelpDialog} dialog - La instancia del diálogo.
       * @param {boolean} [clearFilters=false] - Indica si se deben limpiar todos los filtros.
       */
      _applyFilters: function (dialog, clearFilters = false) {
        const oBinding = dialog.getTable().getBinding();
        let allFilters = [];

        const dialogMetadata = dialog.dialogMetadata;

        if (!clearFilters) {
          const filtersFromUser = getFiltersFromMetadata(dialogMetadata);
          allFilters = [...filtersFromUser];

          if (oPrefilters.length > 0 && oPrefilters[0].values !== '') {
            oPrefilters.forEach((pref) => {
              const filter = new sap.ui.model.Filter(
                pref.path,
                pref.operator,
                pref.value1 || pref.values,
                pref.value2
              );
              allFilters.push(filter);
            });
          }
        }

        oBinding.filter(
          allFilters.length
            ? new sap.ui.model.Filter({ filters: allFilters, and: true })
            : []
        );

        if (oSorters && oSorters.key) {
          oBinding.sort(
            new sap.ui.model.Sorter(oSorters.key, oSorters.Descending)
          );
        }

        dialog.update();
      },

      /**
       * Crea la instancia del diálogo de ayuda de valor.
       * @param {object} config - Objeto de configuración del diálogo.
       * @returns {Promise<sap.ui.comp.valuehelpdialog.ValueHelpDialog>} La instancia del diálogo.
       */
      _createValueHelp: async function (config) {
        const groupName = uid();
        const filterGroupItems = [];
        const dialogMetadata = {
          columnDefinition: config.columns,
          columns: {},
          filterId2ColId: {},
        };

        // Construcción dinámica de filtros según columnas
        config.columns.forEach((colDef) => {
          const searchFieldId = groupName + colDef.key;
          dialogMetadata.columns[colDef.key] = {
            searchFieldId,
            filterValues: [],
          };
          dialogMetadata.filterId2ColId[searchFieldId] = colDef.key;

          const oFilterField = new sap.ui.mdc.FilterField({
            id: searchFieldId,
            defaultOperator:
              colDef.defaultOperator || sap.ui.model.FilterOperator.Contains,
            operators: [sap.ui.model.FilterOperator.Contains],
            change: (oEvent) => {
              const filterID = oEvent.getSource().getId();
              const colId = dialogMetadata.filterId2ColId[filterID];
              dialogMetadata.columns[colId].filterValues =
                oEvent.getParameter("conditions");
            },
            dataType: colDef.tipo,
          });

          if (colDef.tipo === "sap.ui.model.type.Integer") {
            oFilterField.defaultOperator = FilterOperator.EQ;
          }

          if (colDef.visibleFilter) {
            filterGroupItems.push(
              new sap.ui.comp.filterbar.FilterGroupItem({
                groupName: uid() + colDef.key,
                name: colDef.key,
                label: colDef.label,
                control: oFilterField,
              })
            );
          }

          dialogMetadata.columns[colDef.key].filterField = oFilterField;
        });

        // Creación del ValueHelpDialog
        const dialog = new ValueHelpDialog({
          draggable: false,
          title: config.Title,
          supportMultiselect: config.EnableMultiselect,
          supportRanges: config.EnableRanges,
          key: config.KeyField,
          descriptionKey: config.keyDescField,
          filterBar: new sap.ui.comp.filterbar.FilterBar({
            isRunningInValueHelpDialog: true,
            advancedMode: true,
            showClearOnFB: true,
            showRestoreOnFB: false,
            showRestoreButton: false,
            filterBarExpanded: true,
            filterGroupItems: filterGroupItems,
          }),
        });

        const rangeKeyFields = config.columns
          .filter((c) => c.enableRange)
          .map((c) => ({
            label: c.label,
            placeholder: c.label,
            key: c.key,
            type: c.type,
          }));

        if (rangeKeyFields.length) {
          dialog.setRangeKeyFields(rangeKeyFields);
        }

        // Eventos
        dialog.getFilterBar().attachSearch(() => {
          this._applyFilters(dialog);
        });

        dialog.getFilterBar().attachClear(() => {
          Object.values(dialogMetadata.columns).forEach(
            (col) => (col.filterValues = [])
          );
          dialog
            .getFilterBar()
            .getAllFilterItems()
            .forEach((oItem) => {
              const oControl = oItem.getControl();
              if (
                oControl &&
                oControl.getConditions &&
                oControl.getConditions().length > 0
              ) {
                oControl.setConditions([]);
              }
            });
          this._applyFilters(dialog, true);
        });

        dialog.attachCancel((oEvent) => {
          try {
            dialog.close();
          } catch (e) {
            console.warn("Error closing ValueHelpDialog on cancel:", e);
          }
        });

        dialog.addStyleClass("hideCopyButton");

        // Tabla
        const oTable = await dialog.getTableAsync();
        if (config.EnableMultiselect === false) {
          oTable.attachRowSelectionChange(() => dialog.close());
        }
        oTable.setNoData(config.noDataText);
        oTable.setModel(config.Model);

        if (oTable.bindRows) {
          config.columns.forEach((colDef) => {
            oTable.addColumn(
              new sap.ui.table.Column({
                label: colDef.label,
                template: colDef.key,
              })
            );
          });
          oTable.bindRows(config.Entity);
        } else {
          const cells = [];
          config.columns.forEach((colDef) => {
            oTable.addColumn(
              new sap.m.Column({
                header: new sap.m.Label({ text: colDef.label }),
              })
            );
            cells.push(new sap.m.Text({ text: `{${colDef.key}}` }));
          });
          oTable.bindItems(config.Entity, new sap.m.ColumnListItem({ cells }));
        }

        // Evento OK
        dialog.attachOk((oEvent) => {
          try {
            const tokens = oEvent.getParameter && oEvent.getParameter("tokens");
            if (tokens && tokens.length > 0) {
              const descCol = config.columns.find(
                (c) =>
                  c.label &&
                  c.label.toLowerCase() ===
                    config.View.getController()
                      ._i18n("descripcion")
                      .toLowerCase()
              );
              const descField = descCol ? descCol.key : config.keyDescField;
              tokens.forEach((token) => {
                const key = token.getKey ? token.getKey() : null;
                if (key && descField) {
                  const desc = findDescriptionInTable(
                    oTable,
                    config.KeyField,
                    descField,
                    key
                  );
                  if (desc) {
                    token.setText(desc);
                  }
                }
              });
            }
          } catch (e) {
            // No se rompe el flujo
          }

          if (typeof config.CallbackFunction === "function") {
            config.CallbackFunction.call(this, oEvent);
          }
        });

        // Asignación de metadata y configuración al diálogo
        dialog.dialogMetadata = dialogMetadata;
        oSorters = config.Sort || {};
        oPrefilters = config.preFilters || [];
        dialog.update();

        return dialog;
      },

    });
  }
);
