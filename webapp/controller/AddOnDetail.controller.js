sap.ui.define([
	"sap/ui/core/mvc/Controller"
], function (Controller) {
	"use strict";

	return Controller.extend("projectmonitor.controller.AddOnDetail", {
		onInit: function () {
			this.oOwnerComponent = this.getOwnerComponent();
			this.oRouter = this.oOwnerComponent.getRouter();
			this.oViewStateModel = this.oOwnerComponent.getModel("viewState");

			// Initialize isEditable property in viewState model if not present

			if (!this.oViewStateModel) {
				this.oViewStateModel = new sap.ui.model.json.JSONModel({
					isEditable: false
				});
				this.oOwnerComponent.setModel(this.oViewStateModel, "viewState");
			} else {
				// Ensure isEditable is false on init
				this.oViewStateModel.setProperty("/isEditable", false);
			}

			this.oRouter.getRoute("addondetail").attachPatternMatched(this._onAddonMatched, this);
		},

		_onAddonMatched: function (oEvent) {

			// Reset edit mode when switching items
			this.oViewStateModel.setProperty("/isEditable", false);

			// Reset the ToggleButton state if you have an ID for it
			var oEditBtn = this.getView().byId("idEditAddonToggleButton");
			if (oEditBtn) {
				oEditBtn.setPressed(false);
			}

			var oObjectPage = this.getView().byId("idAddonObjectPageLayout");
			if (oObjectPage) {
				oObjectPage.setShowFooter(false);
			}


			// Updated to match 'addonId' from manifest pattern
			this._addonId = oEvent.getParameter("arguments").addonId;

			this.getView().bindElement({
				path: "/Nodes(" + this._addonId + ")",
				events: {
					dataRequested: function () {
						this.getView().setBusy(true);
					}.bind(this),
					dataReceived: function () {
						this.getView().setBusy(false);
					}.bind(this)
				}
			});
		},

		onEditToggleButtonPress: function (oEvent) {
			var bPressed = oEvent.getParameter("pressed");
			var oObjectPage = this.getView().byId("idAddonObjectPageLayout");

			// Show footer and enable form editing based on button state
			oObjectPage.setShowFooter(bPressed);
			this.oViewStateModel.setProperty("/isEditable", bPressed);
		},

		onCancelButtonPress: function () {
			var oObjectPage = this.getView().byId("idAddonObjectPageLayout");
			var oEditBtn = this.getView().byId("idEditAddonToggleButton");

			// 1. Hide footer and disable editing
			oObjectPage.setShowFooter(false);
			this.oViewStateModel.setProperty("/isEditable", false);

			// 2. Untoggle the Edit button
			oEditBtn.setPressed(false);

			// 3. Reset pending changes in the model (if any)
			var oModel = this.getView().getModel();
			if (oModel && oModel.hasPendingChanges()) {
				oModel.resetChanges();
			}
		},

		handleFullScreen: function () {
			var sNextLayout = this.oViewStateModel.getProperty("/actionButtonsInfo/midColumn/fullScreen");
			this.oRouter.navTo("addondetail", {
				layout: sNextLayout,
				addonId: this._addonId
			});
		},

		handleExitFullScreen: function () {
			var sNextLayout = this.oViewStateModel.getProperty("/actionButtonsInfo/midColumn/exitFullScreen");
			this.oRouter.navTo("addondetail", {
				layout: sNextLayout,
				addonId: this._addonId
			});
		},

		handleClose: function () {
			var sNextLayout = this.oViewStateModel.getProperty("/actionButtonsInfo/midColumn/closeColumn");
			this.oRouter.navTo("master", {
				layout: sNextLayout
			});
		},

		onExit: function () {
			this.oRouter.getRoute("addondetail").detachPatternMatched(this._onAddonMatched, this);
		}
	});
});