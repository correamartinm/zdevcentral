sap.ui.define(
  ["sap/ui/core/UIComponent", "concentrix/zdevcentral/model/models"],
  (UIComponent, models) => {
    "use strict";

    return UIComponent.extend("concentrix.zdevcentral.Component", {
      metadata: {
        manifest: "json",
        interfaces: ["sap.ui.core.IAsyncContentCreation"],
      },

      init() {
        // call the base component's init function
        UIComponent.prototype.init.apply(this, arguments);

        let appModel = new sap.ui.model.json.JSONModel();
        appModel.loadData("../json/fakedata.json");
        this.setModel(appModel, "appModel");

        let NewModel = new sap.ui.model.json.JSONModel();
        NewModel.loadData("../json/ClearModel.json");
        this.setModel(NewModel, "NewRecordModel");

        // set the device model
        this.setModel(models.createDeviceModel(), "device");

        // enable routing
        this.getRouter().initialize();
      },
    });
  }
);
