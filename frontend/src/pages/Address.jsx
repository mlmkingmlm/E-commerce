
import { useEffect, useState } from 'react'
import UserSidebar from '../component/UserSidebar'
import { useDispatch, useSelector } from 'react-redux'
import {
  createAddress,
  deleteAddress,
  getAddress,
  updateAddress
} from "../Redux/ActionCreators/AddressActionCreator"
import FormValidator from '../../validators/FormValidators'

const INITIAL_DATA = {
  name: "",
  mobile: "",
  address: "",
  pincode: "",
  city: "",
  state: ""
}

const INITIAL_ERRORS = {
  name: "",
  mobile: "",
  pincode: "",
  state: "",
  city: "",
  address: ""
}

export default function BuyerAddress() {

  const [option, setOption] = useState("Create")
  const [showModal, setShowModal] = useState(false)
  const [data, setData] = useState(INITIAL_DATA)
  const [errorMessage, setErrorMessage] = useState(INITIAL_ERRORS)
  const [updateId, setUpdateId] = useState("")
  const [loading, setLoading] = useState(false)

  const AddressStateData = useSelector(
    state => state.AddressStateData?.data || []
  )

  const dispatch = useDispatch()

  // Fetch Address
  function fetchAddress() {
    dispatch(getAddress())
  }

  useEffect(() => {
    fetchAddress()
  }, [])

  // Reset Form
  function resetForm() {
    setData({ ...INITIAL_DATA })
    setErrorMessage({ ...INITIAL_ERRORS })
    setUpdateId("")
    setOption("Create")
  }

  // Close Modal
  function closeModal() {
    setShowModal(false)
    resetForm()
  }

  // Input Handler
  function getInputData(e) {
    const { name, value } = e.target

    setData(old => ({
      ...old,
      [name]: value
    }))

    setErrorMessage(old => ({
      ...old,
      [name]: FormValidator(e)
    }))
  }

  // Create / Update Address
  async function postAddress(e) {
    e.preventDefault()

    if (loading) return

    const errors = {}

    Object.keys(INITIAL_DATA).forEach(key => {
      errors[key] = FormValidator({
        target: {
          name: key,
          value: data[key]
        }
      })
    })

    setErrorMessage(errors)

    if (Object.values(errors).some(error => error)) {
      return
    }

    setLoading(true)

    try {
      if (option === "Create") {
        dispatch(createAddress(data))
      } else {
        dispatch(updateAddress({
          id: updateId,
          data: data
        }))
      }

      fetchAddress()
      closeModal()

    } catch (error) {
      console.error("Address Error:", error)
    } finally {
      setLoading(false)
    }
  }

  // Delete Address
  async function deleteRecord(id) {
    try {
      await dispatch(deleteAddress(id))
      fetchAddress()
    } catch (error) {
      console.error("Delete Address Error:", error)
    }
  }

  return (
    <>
      {/*start page content*/}
      <div className="page-content">

        {/*start product details*/}
        <section className="section-padding">
          <div className="container">

            <div className="d-flex align-items-center px-3 py-2 border mb-4">
              <div className="text-start">
                <h4 className="mb-0 h4 fw-bold">
                  Account - Addresses
                </h4>
              </div>
            </div>

            <div
              className="btn btn-dark btn-ecomm d-xl-none position-fixed top-50 start-0 translate-middle-y"
              data-bs-toggle="offcanvas"
              data-bs-target="#offcanvasNavbarFilter"
            >
              <span>
                <i className="bi bi-person me-2" />
                Account
              </span>
            </div>

            <div className="row">

              <div className="col-12 col-xl-3 filter-column">
                <nav className="navbar navbar-expand-xl flex-wrap p-0">

                  <div
                    className="offcanvas offcanvas-start"
                    tabIndex={-1}
                    id="offcanvasNavbarFilter"
                    aria-labelledby="offcanvasNavbarFilterLabel"
                  >

                    <div className="offcanvas-header">
                      <h5
                        className="offcanvas-title mb-0 fw-bold text-uppercase"
                        id="offcanvasNavbarFilterLabel"
                      >
                        Account
                      </h5>

                      <button
                        type="button"
                        className="btn-close text-reset"
                        data-bs-dismiss="offcanvas"
                        aria-label="Close"
                      />
                    </div>

                    <UserSidebar />

                  </div>
                </nav>
              </div>

              <div className="col-12 col-xl-9">

                <div className="card rounded-0">

                  <div className="card-header bg-light">

                    <div className="d-flex align-items-center">

                      <div className='d-flex w-100 align-items-center'>

                        <div className="w-50">
                          <h5 className="fw-bold mb-0 address-btn">
                            Saved Address
                          </h5>
                        </div>

                        <div className="w-50 text-end">

                          <button
                            type="button"
                            className="btn btn-ecomm address-btn text-end"
                            onClick={() => {
                              resetForm()
                              setShowModal(true)
                            }}
                          >
                            <i className="bi bi-plus-lg me-2" />
                            Add New Address
                          </button>

                        </div>

                      </div>

                      {/* Modal */}
                      <div
                        className={`modal fade ${showModal ? "show" : ""}`}
                        id="exampleModal"
                        tabIndex="-1"
                        role="dialog"
                        aria-modal={showModal}
                        style={{
                          display: showModal ? "block" : "none"
                        }}
                      >

                        <div className="modal-dialog modal-dialog-scrollable">

                          <div className="modal-content">

                            <div className="modal-header">

                              <h1
                                className="modal-title fs-5"
                                id="exampleModalLabel"
                              >
                                {option === "Create"
                                  ? "Add New Address"
                                  : "Update Address"}
                              </h1>

                              <button
                                type="button"
                                className="btn-close"
                                onClick={closeModal}
                              />

                            </div>

                            <form onSubmit={postAddress}>

                              <div className="modal-body address-modal">

                                <div className="row">

                                  <div className="col-12 mb-3">

                                    <label htmlFor="name">
                                      Name
                                    </label>

                                    <input
                                      type="text"
                                      id="name"
                                      name="name"
                                      onChange={getInputData}
                                      value={data.name}
                                      placeholder='Full Name'
                                      className={`form-control ${errorMessage?.name ? 'border-danger' : 'border-dark'}`}
                                    />

                                    {errorMessage?.name && (
                                      <p style={{ fontSize: 10 }} className="m-0 p-0 mt-1 text-danger">
                                        {errorMessage.name}
                                      </p>
                                    )}

                                  </div>

                                  <div className="col-md-6 mb-3">

                                    <label htmlFor="mobile">
                                      Phone Mobile
                                    </label>

                                    <input
                                      type="text"
                                      id="mobile"
                                      name="mobile"
                                      onChange={getInputData}
                                      value={data.mobile}
                                      placeholder='Phone Number'
                                      className={`form-control ${errorMessage?.mobile ? 'border-danger' : 'border-dark'}`}
                                    />

                                    {errorMessage?.mobile && (
                                      <p style={{ fontSize: 10 }} className="m-0 p-0 mt-1 text-danger">
                                        {errorMessage.mobile}
                                      </p>
                                    )}

                                  </div>

                                  <div className="col-md-6 mb-3">

                                    <label htmlFor="pincode">
                                      Pin Code
                                    </label>

                                    <input
                                      type="text"
                                      id="pincode"
                                      name="pincode"
                                      onChange={getInputData}
                                      value={data.pincode}
                                      placeholder='Pin Code'
                                      className={`form-control ${errorMessage?.pincode ? 'border-danger' : 'border-dark'}`}
                                    />

                                    {errorMessage?.pincode && (
                                      <p style={{ fontSize: 10 }} className="m-0 p-0 mt-1 text-danger">
                                        {errorMessage.pincode}
                                      </p>
                                    )}

                                  </div>

                                  <div className="col-md-6 mb-3">

                                    <label htmlFor="city">
                                      City Name
                                    </label>

                                    <input
                                      type="text"
                                      id="city"
                                      name="city"
                                      onChange={getInputData}
                                      value={data.city}
                                      placeholder='City Name'
                                      className={`form-control ${errorMessage?.city ? 'border-danger' : 'border-dark'}`}
                                    />

                                    {errorMessage?.city && (
                                      <p style={{ fontSize: 10 }} className="m-0 p-0 mt-1 text-danger">
                                        {errorMessage.city}
                                      </p>
                                    )}

                                  </div>

                                  <div className="col-md-6 mb-3">

                                    <label htmlFor="state">
                                      State Name
                                    </label>

                                    <input
                                      type="text"
                                      id="state"
                                      name="state"
                                      onChange={getInputData}
                                      value={data.state}
                                      placeholder='State Name'
                                      className={`form-control ${errorMessage?.state ? 'border-danger' : 'border-dark'}`}
                                    />

                                    {errorMessage?.state && (
                                      <p style={{ fontSize: 10 }} className="m-0 p-0 mt-1 text-danger">
                                        {errorMessage.state}
                                      </p>
                                    )}

                                  </div>

                                  <div className="col-12 mb-3">

                                    <label htmlFor="address">
                                      Address
                                    </label>

                                    <textarea
                                      id="address"
                                      name="address"
                                      onChange={getInputData}
                                      value={data.address}
                                      placeholder='Address...'
                                      className={`form-control ${errorMessage?.address ? 'border-danger' : 'border-dark'}`}
                                    />

                                    {errorMessage?.address && (
                                      <p style={{ fontSize: 10 }} className="mt-1 text-danger">
                                        {errorMessage.address}
                                      </p>
                                    )}

                                  </div>

                                </div>
                              </div>

                              <div className="modal-footer">

                                <button
                                  type="submit"
                                  className="btn btn-dark"
                                  disabled={loading}
                                >
                                  {loading ? "Please Wait..." : option}
                                </button>

                                <button
                                  type="button"
                                  className="btn btn-secondary"
                                  onClick={closeModal}
                                  disabled={loading}
                                >
                                  Close
                                </button>

                              </div>

                            </form>

                          </div>
                        </div>
                      </div>

                    </div>
                  </div>

                  {/* Address List */}
                  <div className="card-body">

                    {AddressStateData.length > 0 ? (

                      AddressStateData.map(item => {

                        return (
                          <div
                            className="card rounded-0 mb-3"
                            key={item._id}
                          >

                            <div className="card-body">

                              <div className="d-flex flex-column flex-xl-row gap-3">

                                <div className="address-info form-check flex-grow-1">

                                  <label className="form-check-label">

                                    <span className="fw-bold mb-0 h5">
                                      {item.name}
                                    </span>

                                    <br />

                                    {item.address}
                                    <br />

                                    {item.city}, {item.state}, {item.pincode}
                                    <br />

                                    Mobile:
                                    <span className="text-dark fw-bold">
                                      {item.mobile}
                                    </span>

                                    <br />

                                  </label>

                                </div>

                                <div className="d-none d-xl-block vr" />

                                <div className="d-grid gap-2 align-self-start align-self-xl-center">

                                  <button
                                    type="button"
                                    className="btn btn-outline-dark px-5 btn-ecomm"
                                    onClick={() => deleteRecord(item._id)}
                                  >
                                    Remove
                                  </button>

                                  <button
                                    type="button"
                                    className="btn btn-outline-dark px-5 btn-ecomm"
                                    onClick={() => {

                                      setShowModal(true)
                                      setUpdateId(item._id)
                                      setOption("Update")

                                      setErrorMessage({
                                        ...INITIAL_ERRORS
                                      })

                                      setData({
                                        name: item.name || "",
                                        mobile: item.mobile || "",
                                        address: item.address || "",
                                        pincode: item.pincode || "",
                                        city: item.city || "",
                                        state: item.state || ""
                                      })

                                    }}
                                  >
                                    Edit
                                  </button>

                                </div>

                              </div>
                            </div>
                          </div>
                        )

                      })

                    ) : (

                      // No Item Found
                      <div className="text-center py-5">
                        <h5 className="fw-bold text-muted">
                          No Item Found!
                        </h5>
                        <p className="text-muted mb-0">
                          No saved address available.
                        </p>
                      </div>

                    )}

                  </div>

                </div>
              </div>

            </div>
          </div>
        </section>

      </div>
    </>
  )
}
