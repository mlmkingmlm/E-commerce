import React, { useState, useEffect } from 'react'
import Breadcrup from '../component/Breadcrup'
import UserSidebar from '../component/UserSidebar'
import { Link, useNavigate } from 'react-router-dom'
import FormValidator from "../../validators/FormValidators"
import { toast } from "react-toastify";


function Updateprofile() {
  let [data, setData] = useState({
    name: "",
    phone: "",
    email: ""
  })
  let [errorMessage, setErrorMessage] = useState({
    name: "",
    email: "",
    phone: ""
  })
  let navigate = useNavigate()
  let [show, setShow] = useState(false);

  useEffect(() => {
    (async () => {
      let response = await fetch(`http://localhost:8000/api/user/profile`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`
        }
      })
      response = await response.json()

      console.log(response)
      if (response)
        setData(response.resultObj)
      else
        alert("Something Went Wrong")
    })()
  }, [])

  function getInputData(e) {
    var { name, value } = e.target
    setErrorMessage(old => {
      return {
        ...old,
        [name]: FormValidator(e)
      }
    })
    setData(old => {
      return {
        ...old,
        [name]: value

      }
    })

  }

  async function postData(e) {
    e.preventDefault()
    let error = Object.values(errorMessage).find(x => x !== "")
    if (error)
      setShow(true)
    else {
      let response = await fetch(`http://localhost:8000/api/user/profile/update`, {
        method: "PATCH",
        headers: {
          "content-type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`
        },
        body: JSON.stringify({ ...data })
      })
      response = await response.json()
      if (response.success) {
        localStorage.setItem("name", data.name)
        navigate("/profile")
        toast.success(response.message);
      }
      else {
        toast.error(response.message)
      }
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
              <div className="text-center m-auto">
                <h4 className="mb-0 h4 fw-bold text-center">Account - Edit Profile</h4>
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
              <div className="col-12 col-xl-7">
                <div className="card rounded-0">
                  <div className="card-body p-lg-5">
                    <h5 className="mb-0 fw-bold">Edit Details</h5>
                    <hr />
                    <form onSubmit={postData}>
                      <div className="row row-cols-1 g-3">
                        <div className="col">
                          <div className="form-floating">
                            <input
                              type="text"
                              className="form-control rounded-0"
                              id="floatingInputName"
                              placeholder="Name"
                              name='name'
                              value={data.name}
                              onChange={getInputData}
                            />
                            <label htmlFor="floatingInputName">Name</label>
                          </div>
                          {show && errorMessage.name ? <p className='text-danger'>{errorMessage.name}</p> : ""}
                        </div>
                        <div className="col">
                          <div className="form-floating">
                            <input
                              type="text"
                              className="form-control rounded-0"
                              id="floatingInputNumber"
                              placeholder="Name"
                              name='phone'
                              value={data.phone}
                              onChange={getInputData}
                            />
                            <label htmlFor="floatingInputNumber">
                              Mobile Number
                            </label>
                          </div>
                          {show && errorMessage.phone ? <p className='text-danger'>{errorMessage.phone}</p> : ""}

                        </div>

                        <div className="col">
                          <button
                            type="submit"
                            className="btn btn-dark py-3 btn-ecomm w-100"
                          >
                            Save Details
                          </button>
                        </div>
                      </div>
                    </form>
                  </div>
                </div>
              </div>
            </div>
            {/*end row*/}
          </div>
        </section>
      </div>
      {/*end page content*/}
    </>

  )
}

export default Updateprofile
