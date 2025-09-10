sap.ui.define(
  ["sap/ui/core/mvc/Controller", "./AdvanceHelpDialog", "../model/formatter"],
  (Controller, AdvanceHelpDialog, formatter) => {
    "use strict";

    let ActiveItem = {},
      sFileName = "";

    return Controller.extend("concentrix.zdevcentral.controller.MainView", {
      formatter: formatter,
      _i18n: function (oString) {
        return this.getOwnerComponent()
          .getModel("i18n")
          .getResourceBundle()
          .getText(oString);
      },

      onInit: function () {},

      onAfterRendering: function () {
        this.appModel = this.getView().getModel("appModel");
        this.newRecordModel = this.getView().getModel("NewRecordModel");
      },

      //  Control del Foco
      onsubmit: function (oEvent) {
        this.onNextFormElementFocus(oEvent);
      },

      onNextFormElementFocus: function (oEvent) {
        let oActualFormElement = oEvent.getSource().getParent(),
          aAllFormElents = oEvent
            .getSource()
            .getParent()
            .getParent()
            .getFormElements(),
          nMax = aAllFormElents.length;

        let oElementPosition = function (arr, objeto) {
          return arr.findIndex((item) => {
            return Object.keys(objeto).every(
              (key) => item[key] === objeto[key]
            );
          });
        };

        let nActualIndex = oElementPosition(aAllFormElents, oActualFormElement);
        if (nActualIndex === nMax - 1) return;
        let oNextControl = aAllFormElents[nActualIndex + 1].getFields()[0];
        this._onFocusControl(oNextControl);
      },

      _onFocusControl: function (oControl) {
        if (!oControl) return;
        setTimeout(() => {
          oControl.focus();
        }, 300);
      },

      // Ayudas de Busqueda

      AVHD_Recurso: function (oEvent) {
        let appModel = this.getOwnerComponent().getModel("appModel"),
          help = new AdvanceHelpDialog();

        const config = {
          View: this.getView(),
          Title: oEvent.getSource().getParent().getLabel(),
          noDataText: this._i18n("sindatos"),
          Model: this.getOwnerComponent().getModel("appModel"),
          Source: oEvent.getSource(),
          EnableMultiselect: false,
          EnableRanges: false,
          KeyField: "Legajo",
          keyDescField: "Nombre",
          Entity: "/Developers",
          Sort: false, // false en caso de vacio
          preFilters: [
            {
              path: "SociedadId",
              operator: sap.ui.model.FilterOperator.Contains,
              values: oEvent.getSource().getValue(),
            },
          ],
          columns: [
            {
              label: this._i18n("lbl.legajo"),
              key: "Legajo",
              type: "string",
              typeInstance: new sap.ui.model.type.String(),
              tipo: "sap.ui.model.type.String",
              visibleFilter: true,
            },
            {
              label: this._i18n("lbl.nombre"),
              key: "Nombre",
              type: "string",
              typeInstance: new sap.ui.model.type.String(),
              tipo: "sap.ui.model.type.String",
              visibleFilter: true,
            },
            {
              label: this._i18n("lbl.apellido"),
              key: "Apellido",
              type: "string",
              typeInstance: new sap.ui.model.type.String(),
              tipo: "sap.ui.model.type.String",
              visibleFilter: true,
            },
          ],

          CallbackFunction: jQuery.proxy(function (oEventReturn) {
            oEventReturn.oSource.close();
            var tokens = oEventReturn.getParameter("tokens");

            if (config.EnableMultiselect === true) {
              config.Source.setTokens(tokens);
              config.Source.fireTokenUpdate();
            } else {
              var selectedRow = tokens[0].data().row;
              config.Source.setValue(selectedRow[config.KeyField]);
              config.Source.fireChange();
            }
          }, this),
        };

        help.open(config);
      },

      //  Cambio de Tab

      onChangeTabKey: function () {
        let sFieldAdd, sTableId, sParameter;

        switch (this.appModel.getProperty("/ActiveTabKey")) {
          case "DEV":
            sTableId = "DevTable";
            sFieldAdd = "/addDeveloper";
            sParameter = "/DevAdd";
            sFileName = this._i18n("title.desarollador");
            break;

          case "SKILLS":
            sTableId = "SkillTable";
            sFieldAdd = "/addSkill";
            sParameter = "/SkillAdd";
            sFileName = this._i18n("title.skills");
            break;

          case "PERFORMANCE":
            sTableId = "PerformanceTable";
            sFieldAdd = "/addPerformance";
            sParameter = "/PerformanceAdd";
            sFileName = this._i18n("title.performance");
            break;

          case "RELATION":
            sTableId = "RelationTable";
            sFieldAdd = "/addRelation";
            sParameter = "/RelationAdd";
            sFileName = this._i18n("title.relacionlaboral");
            break;
          default:
            sTableId = "DevTable";
            sFieldAdd = "/addDeveloper";
            sParameter = "/DevAdd";
            sFileName = this._i18n("title.desarollador");
            break;
        }

        let oTable = this.getView().byId(sTableId),
          sProperty = oTable.getBinding("items").getPath(),
          nTableDatalength = this.appModel.getProperty(sProperty).length;

        this.appModel.setProperty("/ActiveDataTableLength", nTableDatalength);
        this.appModel.setProperty("/ActiveFieldAdd", sFieldAdd);
        this.appModel.setProperty("/ActiveDataTable", sTableId);
        this.appModel.setProperty("/ActiveAppParameter", sParameter);
      },

      //  Nuevo Registro
      onNewRecordPanel: function () {
        let ActiveAppParameter = this.appModel.getProperty(
          "/ActiveAppParameter"
        );
        this.appModel.setProperty(ActiveAppParameter, true);
      },

      onEditRecordPanel: function (oEvent) {
        let oTable = oEvent.getSource().getParent().getParent(),
          oModel = this.appModel,
          oItem = oTable.getSelectedItem(),
          oContext = oItem.getBindingContext("appModel"),
          oPath = oContext.getPath(),
          sProperty = oTable.getBinding("items").getPath(),
          that = this;

        let sActiveFieldAdd = this.appModel.getProperty("/ActiveFieldAdd");
        this.newRecordModel.setProperty(sActiveFieldAdd, oContext.getObject());
        let ActiveAppParameter = this.appModel.getProperty(
          "/ActiveAppParameter"
        );
        this.appModel.setProperty(ActiveAppParameter, true);
      },

      //  Filtrado
      onFilterTable: function (oEvent) {
        // 1. Nombres de variables descriptivos y con prefijos
        const sQuery = oEvent.getSource().getValue();
        const oTable = this.getView().byId(
          this.appModel.getProperty("/ActiveDataTable")
        );

        if (!sQuery) {
          oTable.getBinding("items").filter([]);
          return;
        }

        const aFilters = [];
        let oCombinedFilter;

        switch (this.appModel.getProperty("/ActiveTabKey")) {
          case "DEV":
            aFilters.push(
              new sap.ui.model.Filter(
                "Nombre",
                sap.ui.model.FilterOperator.Contains,
                sQuery
              )
            );
            aFilters.push(
              new sap.ui.model.Filter(
                "Apellido",
                sap.ui.model.FilterOperator.Contains,
                sQuery
              )
            );
            aFilters.push(
              new sap.ui.model.Filter(
                "Seniority",
                sap.ui.model.FilterOperator.Contains,
                sQuery
              )
            );
            aFilters.push(
              new sap.ui.model.Filter(
                "Legajo",
                sap.ui.model.FilterOperator.Contains,
                sQuery
              )
            );

            oCombinedFilter = new sap.ui.model.Filter({
              filters: aFilters,
              and: false,
            });
            break;

          case "SKILLS":
            oCombinedFilter = new sap.ui.model.Filter(
              "Nombre",
              sap.ui.model.FilterOperator.Contains,
              sQuery
            );
            break;

          case "PERFORMANCE":
            const aPerformanceFilters = [
              new sap.ui.model.Filter(
                "Recurso",
                sap.ui.model.FilterOperator.Contains,
                sQuery
              ),
              new sap.ui.model.Filter(
                "Responsable",
                sap.ui.model.FilterOperator.Contains,
                sQuery
              ),
            ];
            oCombinedFilter = new sap.ui.model.Filter({
              filters: aPerformanceFilters,
              and: false,
            });
            break;

          case "RELATION":
            oCombinedFilter = new sap.ui.model.Filter(
              "Tipo",
              sap.ui.model.FilterOperator.Contains,
              sQuery
            );
            break;
        }

        const oBinding = oTable.getBinding("items");
        oBinding.filter(oCombinedFilter, "Application");
      },

      // Seleccion

      onItemSelection: function (oEvent) {
        let oTable = oEvent.getSource(),
          oTabBar = this.appModel.getProperty("/ActiveDataTable"),
          oItem = oTable.getSelectedItem();
        if (oItem === null) {
          this.appModel.setProperty("/oPath" + oTabBar, "");
        } else {
          this.appModel.setProperty(
            "/oPath" + oTabBar,
            oItem.getBindingContext("appModel").getPath()
          );
        }
      },

      onClearSelection: function () {
        let oTable = this.byId(this.appModel.getProperty("/ActiveDataTable"));
        oTable.removeSelections();
        this.appModel.setProperty(
          "/oPath" + this.appModel.getProperty("/ActiveDataTable"),
          ""
        );
      },

      //  Guardar

      handleGuardarNuevoRegistro: function (addData, Entidad, AddPanel) {
        let appModel = this.getOwnerComponent().getModel("appModel"),
          NewModel = this.getOwnerComponent().getModel("NewRecordModel"),
          oNewItem = NewModel.getProperty(addData);

        appModel.setProperty(AddPanel, false);
        NewModel.loadData("../json/ClearModel.json");
      },

      //  Eliminar

      handleEliminar: function (oEvent) {
        let oTable = oEvent.getSource().getParent().getParent(),
          oModel = this.appModel,
          oItem = oTable.getSelectedItem(),
          oContext = oItem.getBindingContext("appModel"),
          oPath = oContext.getPath(),
          sProperty = oTable.getBinding("items").getPath(),
          that = this;

        let oMensaje = this._i18n("msg.eliminar"),
          objectMsg = {
            titulo: this._i18n("accioneliminar"),
            mensaje: oMensaje,
            acciones: [
              sap.m.MessageBox.Action.DELETE,
              sap.m.MessageBox.Action.CANCEL,
            ],
            resaltar: sap.m.MessageBox.Action.CANCEL,
            details: "",
          };

        this._onShowMsgBoxFormatted(objectMsg).then((rta) => {
          if (rta === "DELETE") {
            //
          }
        });
      },

      //   Developers

      handleNewDeveloper: function (oEvent) {
        let addEntity = "/addDeveloper",
          dataEntity = "/Developers",
          addPanelEntity = "/DevAdd";

        this.handleGuardarNuevoRegistro(addEntity, dataEntity, addPanelEntity);
      },

      handleNewSkill: function (oEvent) {
        let addEntity = "/addSkill",
          dataEntity = "/Skills",
          addPanelEntity = "/SkillAdd";

        this.handleGuardarNuevoRegistro(addEntity, dataEntity, addPanelEntity);
      },

      handleNewPerformance: function (oEvent) {
        let addEntity = "/addPerformance",
          dataEntity = "/Performance",
          addPanelEntity = "/PerformanceAdd";

        this.handleGuardarNuevoRegistro(addEntity, dataEntity, addPanelEntity);
      },

      handleNewRelation: function (oEvent) {
        let addEntity = "/addRelation",
          dataEntity = "/Relation",
          addPanelEntity = "/RelationAdd";

        this.handleGuardarNuevoRegistro(addEntity, dataEntity, addPanelEntity);
      },

      handleEditarDesarrolladorCancelar: function (oEvent) {
        let oItem = oEvent.getSource().getParent();
        let oContext = oItem.getBindingContext("appModel");
        let oData = this.appModel.getProperty(oContext.getPath());
        oData.SubConceptoCompensacionID = ActiveItem.SubConceptoCompensacionID;

        oData.ConceptoCompensacionID = ActiveItem.ConceptoCompensacionID;
        oData.Descripcion = ActiveItem.Descripcion;
        oData.Pais_PaisID = ActiveItem.Pais_PaisID;
        oData.PayComponent = ActiveItem.PayComponent;
        oData.Order = ActiveItem.Order;
        oData.editable = !oData.editable;
        this.appModel.setProperty("/ActiveEditRecord", oData.editable);
        this.appModel.refresh();
        ActiveItem = {};
      },

      handleEditarDesarrollador: function (oEvent) {
        let oItem = oEvent.getSource().getParent();
        let oContext = oItem.getBindingContext("appModel");
        let oData = this.appModel.getProperty(oContext.getPath());

        ActiveItem.ConceptoCompensacionID = oData.ConceptoCompensacionID;
        ActiveItem.Descripcion = oData.Descripcion;
        ActiveItem.Pais_PaisID = oData.Pais_PaisID;
        ActiveItem.PayComponent = oData.PayComponent;
        ActiveItem.Order = oData.Order;
        oData.editable = !oData.editable;
        this.appModel.setProperty("/ActiveEditRecord", oData.editable);
        this.appModel.refresh();
      },

      handleEditarDesarrolladorGuardar: function (oEvent) {
        let oItem = oEvent.getSource().getParent();
        let oContext = oItem.getBindingContext("appModel");
        let oData = this.appModel.getProperty(oContext.getPath());
        oData.editable = !oData.editable;
        this.appModel.refresh();
        this.appModel.setProperty("/ActiveEditRecord", oData.editable);
      },

      //  Mensajeria

      _onShowMsgBoxFormatted: function (MsgObj) {
        return new Promise((resolve, reject) => {
          sap.ui.require(["sap/m/MessageBox"], (MessageBox) => {
            MessageBox.show(
              new sap.m.FormattedText({
                htmlText: MsgObj.mensaje,
              }),
              {
                icon: MsgObj.icono,
                title: MsgObj.titulo,
                onClose: function (oAction) {
                  resolve(oAction);
                }.bind(this),
                styleClass: MsgObj.stilo,
                actions: MsgObj.acciones,
                emphasizedAction: MsgObj.resaltar,
                details: MsgObj.details,
              }
            );
          });
        });
      },

      _onCreateModel: function (oModel, oView, oEntity, oPayload) {
        return new Promise((resolve, reject) => {
          oView.setBusy(true);

          oModel.create(oEntity, oPayload, {
            success: function (oData) {
              oView.setBusy(false);
              //oModel.refresh(true);

              resolve({ Respuesta: "OK", Datos: oData });
            }.bind(this),

            error: function (oError) {
              oView.setBusy(false);
              //oModel.refresh(true);
              reject(oError);
              // Reiniciar
            }.bind(this),
          });
        });
      },

      _onUpdateModel: function (oModel, oView, oPath, oPayload) {
        return new Promise((resolve, reject) => {
          oView.setBusy(true);

          oModel.update(oPath, oPayload, {
            success: function (oData) {
              oView.setBusy(false);
              //oModel.refresh(true);
              resolve({ Respuesta: "OK", Datos: oData });
            }.bind(this),

            error: function (oError) {
              oView.setBusy(false);
              //oModel.refresh(true);
              reject(oError);
              // Reiniciar
            }.bind(this),
          });
        });
      },

      _onDeleteModel: function (oModel, oView, oPath) {
        return new Promise((resolve, reject) => {
          oView.setBusy(true);
          oModel.remove(oPath, {
            method: "DELETE",
            success: function (oData) {
              oView.setBusy(false);
              //oModel.refresh(true);
            }.bind(this),
            error: function (oError) {
              oView.setBusy(false);
            }.bind(this),
          });
        });
      },
    });
  }
);
