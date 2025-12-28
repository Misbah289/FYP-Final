import React from 'react'

const Hiring = () => {
    return (
        <div className='flex items-center justify-around pr-10 bg-[#afcfef] py-16'>
            <div className='pl-5'>
                <h2 className='text-5xl font-semibold pb-3 leading-tight'>Smarter Hiring <br /> Faster Jobs  <br />
                    <span className='text-[#367AFF]'>        Powered By AI      </span>
                </h2>
                <p className='text-[#717171] pb-3'>Where to grow your Career as a Beginneer: site or social media?</p>
                <button className='bg-[#367AFF] px-3 py-2 text-white rounded-sm'>Register</button>
            </div>
            <div>
                <img src="/images/hiring/hiring.png" alt="hiring" />
            </div>
        </div>
    )
}

export default Hiring
