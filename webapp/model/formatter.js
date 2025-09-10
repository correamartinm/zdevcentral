sap.ui.define([], function () {
  "use strict";

  return {
    formatNumber: function (value) {
      if (value) {
        return parseFloat(value).toFixed(3);
      }
      return value;
    },

    formateMail: function (sVal) {
      var oValue = sVal.toLowerCase();
      return oValue;
    },

    formatenabled: function (sVal) {
      var rta;
      if (sVal !== null) {
        rta = true;
      } else {
        rta = false;
      }
      return rta;
    },

    formatFecha: function (sFec) {
      var oDateFormat = sap.ui.core.format.DateFormat.getDateInstance({
          pattern: "dd/mm/yyyy",
          strictParsing: true,
        }),
        oFecha = oDateFormat.format(sFec);
      return oFecha;
    },

    formatAntiguedad: function (sAnt) {
      var oAntiguedad = sAnt;

      if (
        oAntiguedad === "" ||
        oAntiguedad === "0000" ||
        oAntiguedad === null
      ) {
        oAntiguedad = "";
      } else {
        oAntiguedad = parseFloat(oAntiguedad);
        oAntiguedad = oAntiguedad + " Años";
      }

      return oAntiguedad;
    },

    formatIcon: function (sTipoFicha, Icono) {
      if (!Icono) {
        if (sTipoFicha) {
          switch (sTipoFicha) {
            case "FAMILIA":
              sTipoFicha = "sap-icon://family-protection";
              break;
            case "SALUD":
              sTipoFicha = "sap-icon://stethoscope";
              break;
            case "JUBILACIONES":
              sTipoFicha = "sap-icon://time-overtime";
              break;
            case "FALLECIMIENTOS":
              sTipoFicha = "sap-icon://clinical-order";
              break;
            case "ANTICIPOS":
              sTipoFicha = "sap-icon://customer-financial-fact-sheet";
              break;
            case "OTROS":
              sTipoFicha = "sap-icon://sap-box";
              break;
            case "VIVIENDA":
              sTipoFicha = "sap-icon://home";
              break;
            case "PRÉSTAMOS":
              sTipoFicha = "sap-icon://decision";
              break;
            case "OBRA SOCIAL":
              sTipoFicha = "sap-icon://customer-and-supplier";
              break;
            case "SEGUROS DE VIDA":
              sTipoFicha = "sap-icon://insurance-life";
              break;
            case "VENTA AL PERSONAL":
              sTipoFicha = "sap-icon://crm-sales";
              break;
            case "SEGUROS DE SEPELIO":
              sTipoFicha = "sap-icon://validate";
              break;
            default:
              sTipoFicha = "sap-icon://error";
              break;
          }
        }
      } else {
        sTipoFicha = Icono;
      }
      return sTipoFicha;
    },

    currencyValue: function (sValue) {
      if (!sValue) {
        return "";
      }

      return parseFloat(sValue).toFixed(2);
    },
  };
});
